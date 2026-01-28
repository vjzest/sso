"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@workspace/ui/components/card";
import { Button } from "@workspace/ui/components/button";
import { ssoApi } from "@/lib/api";
import { LogOut, LayoutDashboard, Globe, Plane, UserCheck, Loader2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

interface Project {
  slug: string;
  name: string;
  roleId: string;
  adminUrl: string;
}

interface SSOUser {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
}

const getProjectIcon = (slug: string) => {
  if (slug.includes("visa")) return <Globe className="w-10 h-10 text-blue-500" />;
  if (slug.includes("passport")) return <Plane className="w-10 h-10 text-indigo-500" />;
  return <LayoutDashboard className="w-10 h-10 text-slate-500" />;
};

export default function SSOProjectSelectionPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<SSOUser | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("ssoUser");
    const storedProjects = localStorage.getItem("ssoProjects");
    const storedIsSuperAdmin = localStorage.getItem("isSuperAdmin");

    if (!storedUser) {
      router.push("/login");
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
      setProjects(storedProjects ? JSON.parse(storedProjects) : []);
      setIsSuperAdmin(storedIsSuperAdmin ? JSON.parse(storedIsSuperAdmin) : false);
    } catch {
      router.push("/login");
    }
  }, [router]);

  const handleProjectSelect = async (project: Project) => {
    if (!user) return;

    setLoading(project.slug);
    setError("");

    try {
      const res = await ssoApi.selectProject(user.email, project.slug);
      window.open(res.data.redirectUrl, "_blank");
      setLoading(null);
    } catch (err: any) {
      setError(err.message || "Failed to redirect to project");
      setLoading(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push("/login");
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-blue-100 p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-3xl font-bold text-slate-900 leading-tight">
              Welcome back, <span className="text-primary">{user.firstName}</span>!
            </h1>
            <p className="text-slate-500 mt-1">Select the portal you wish to manage today.</p>
          </motion.div>

          <Button
            variant="outline"
            onClick={handleLogout}
            className="w-fit bg-white/50 border-slate-200 hover:bg-white transition-all text-slate-600"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </header>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 mb-8 text-sm font-medium text-red-600 bg-red-50/50 border border-red-100 rounded-xl text-center"
          >
            {error}
          </motion.div>
        )}

        <div className="grid gap-8">
          {isSuperAdmin && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-none shadow-xl bg-gradient-to-br from-primary/5 to-primary/10 backdrop-blur-sm border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle className="text-xl flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-primary" />
                      SSO Management
                    </CardTitle>
                    <CardDescription className="mt-1">
                      You have Super Admin access. Manage users and project permissions here.
                    </CardDescription>
                  </div>
                  <Button onClick={() => router.push("/dashboard")} className="hidden md:flex">
                    Open Dashboard
                  </Button>
                </CardHeader>
                <CardContent className="md:hidden pt-0">
                  <Button onClick={() => router.push("/dashboard")} className="w-full">
                    Open Dashboard
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {projects.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <motion.div
                  key={project.slug}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                >
                  <Card
                    className={`group cursor-pointer transition-all border-none shadow-lg hover:shadow-2xl hover:translate-y-[-4px] active:translate-y-[0px] bg-white ring-1 ring-slate-200/50 ${loading === project.slug ? "opacity-70 pointer-events-none" : ""
                      }`}
                    onClick={() => handleProjectSelect(project)}
                  >
                    <CardHeader className="flex flex-row items-start justify-between">
                      <div className="p-3 rounded-2xl bg-slate-50 transition-colors group-hover:bg-slate-100/50">
                        {getProjectIcon(project.slug)}
                      </div>
                      <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Active
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">
                        {project.name}
                      </CardTitle>
                      <CardDescription className="mt-2 line-clamp-2">
                        Manage all {project.name.toLowerCase()} administrative tasks and settings.
                      </CardDescription>
                      <div className="mt-6 flex items-center text-sm font-semibold text-primary opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-10px] group-hover:translate-x-0">
                        {loading === project.slug ? "Connecting..." : "Enter Portal"}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white/40 rounded-3xl border border-dashed border-slate-300 backdrop-blur-sm">
              <Globe className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900">No Projects Assigned</h3>
              <p className="text-slate-500 mt-2">Contact your administrator to get project access.</p>
            </div>
          )}
        </div>

        <footer className="mt-20 pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} Chicago Visa & Passport Portals.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-primary transition-colors">Security Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Support Hub</a>
          </div>
        </footer>
      </div>
    </div>
  );
}
