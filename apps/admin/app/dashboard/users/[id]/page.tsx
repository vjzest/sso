"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { Checkbox } from "@workspace/ui/components/checkbox";
import { Switch } from "@workspace/ui/components/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select";
import { usersApi, projectsApi } from "@/lib/api";
import { ArrowLeft } from "lucide-react";

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  const [projects, setProjects] = useState<any[]>([]);
  const [projectRoles, setProjectRoles] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    password: "",
    image: "",
    ipRestriction: false,
    ipAddress: "",
    autoAssign: false,
    status: "Active" as "Active" | "Archive",
    projectAccess: [] as { project: string; roleId: string; enabled: boolean }[],
  });

  useEffect(() => {
    fetchData();
  }, [userId]);

  const fetchData = async () => {
    try {
      const [userRes, projectsRes] = await Promise.all([
        usersApi.getById(userId),
        projectsApi.getAll(),
      ]);

      const user = userRes.data.user;
      setUserEmail(user.email);
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        username: user.username || "",
        password: "",
        image: user.image || "",
        ipRestriction: user.ipRestriction || false,
        ipAddress: user.ipAddress || "",
        autoAssign: user.autoAssign || false,
        status: user.status || "Active",
        projectAccess: user.projectAccess || [],
      });

      setProjects(projectsRes.data.projects);

      // Fetch roles for each project
      for (const project of projectsRes.data.projects) {
        try {
          const rolesRes = await projectsApi.getRoles(project.slug);
          setProjectRoles((prev) => ({
            ...prev,
            [project.slug]: rolesRes.data.roles?.data || [],
          }));
        } catch (err) {
          console.error(`Failed to fetch roles for ${project.slug}`);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const handleProjectToggle = (projectSlug: string, enabled: boolean) => {
    setFormData((prev) => {
      const existing = prev.projectAccess.find((p) => p.project === projectSlug);
      if (existing) {
        return {
          ...prev,
          projectAccess: prev.projectAccess.map((p) =>
            p.project === projectSlug ? { ...p, enabled } : p
          ),
        };
      }
      return {
        ...prev,
        projectAccess: [...prev.projectAccess, { project: projectSlug, roleId: "", enabled }],
      };
    });
  };

  const handleRoleChange = (projectSlug: string, roleId: string) => {
    setFormData((prev) => ({
      ...prev,
      projectAccess: prev.projectAccess.map((p) =>
        p.project === projectSlug ? { ...p, roleId } : p
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (formData.ipRestriction && !formData.ipAddress) {
      setError("IP address is required when IP restriction is enabled");
      return;
    }

    setLoading(true);

    try {
      const updateData: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        username: formData.username,
        image: formData.image,
        ipRestriction: formData.ipRestriction,
        ipAddress: formData.ipAddress,
        autoAssign: formData.autoAssign,
        status: formData.status,
        projectAccess: formData.projectAccess,
      };
      if (formData.password) {
        updateData.password = formData.password;
      }
      await usersApi.update(userId, updateData);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to update user");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Edit User</CardTitle>
            <p className="text-sm text-gray-500">{userEmail}</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="Enter first name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Enter last name"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="Enter username"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">New Password (leave empty to keep current)</Label>
                <Input
                  id="password"
                  type="text"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter new password"
                  minLength={6}
                />
              </div>

              <div className="flex items-center gap-3">
                <Label htmlFor="ipRestriction">IP Restriction</Label>
                <Switch
                  id="ipRestriction"
                  checked={formData.ipRestriction}
                  onCheckedChange={(checked) => setFormData({ ...formData, ipRestriction: checked })}
                />
              </div>

              {formData.ipRestriction && (
                <div className="space-y-2">
                  <Label htmlFor="ipAddress">IP Address</Label>
                  <Input
                    id="ipAddress"
                    value={formData.ipAddress}
                    onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                    placeholder="Enter IP address"
                  />
                </div>
              )}

              <div className="flex items-center gap-3">
                <Label htmlFor="autoAssign">Auto Assign</Label>
                <Switch
                  id="autoAssign"
                  checked={formData.autoAssign}
                  onCheckedChange={(checked) => setFormData({ ...formData, autoAssign: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: "Active" | "Archive") => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Archive">Archive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <Label>Project Access</Label>
                {projects.length === 0 ? (
                  <p className="text-sm text-gray-500">Loading projects...</p>
                ) : (
                  projects.map((project) => {
                    const access = formData.projectAccess.find((p) => p.project === project.slug);
                    return (
                      <div key={project.slug} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`project-${project.slug}`}
                            checked={access?.enabled || false}
                            onCheckedChange={(checked) =>
                              handleProjectToggle(project.slug, checked as boolean)
                            }
                          />
                          <Label htmlFor={`project-${project.slug}`} className="font-medium">
                            {project.name}
                          </Label>
                        </div>
                        {access?.enabled && (
                          <div className="ml-6">
                            <Label className="text-sm">Admin Type / Role</Label>
                            <Select
                              value={access.roleId}
                              onValueChange={(value) => handleRoleChange(project.slug, value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                              <SelectContent>
                                {projectRoles[project.slug]?.map((role: any) => (
                                  <SelectItem key={role._id} value={role._id}>
                                    {role.title}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
