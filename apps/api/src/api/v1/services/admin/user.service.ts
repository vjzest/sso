import bcrypt from "bcryptjs";
import axios from "axios";
import { UserModel, IProjectAccess } from "../../../../models";
import AppError from "../../../../utils/AppError";
import config, { PROJECTS, ProjectSlug } from "../../../../config";

const syncToProject = async (
  action: "create" | "update" | "revoke" | "deactivate",
  projectSlug: string,
  userData: any
) => {
  const project = PROJECTS[projectSlug as ProjectSlug];
  if (!project) {
    console.warn(`Project ${projectSlug} not found`);
    return null;
  }

  const endpoints: Record<string, string> = {
    create: `${project.apiUrl}/api/v1/admin/sso/create`,
    update: `${project.apiUrl}/api/v1/admin/sso/update/${userData.email}`,
    revoke: `${project.apiUrl}/api/v1/admin/sso/revoke/${userData.email}`,
    deactivate: `${project.apiUrl}/api/v1/admin/sso/deactivate/${userData.email}`,
  };

  try {
    const response = await axios({
      method: action === "create" ? "post" : action === "update" ? "put" : "post",
      url: endpoints[action],
      data: userData,
      headers: {
        "x-sso-api-key": config.ssoApiKey,
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error: any) {
    console.error(`Failed to sync ${action} to ${projectSlug}:`, error.message);
    return null;
  }
};

export const createUser = async (userData: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
  image?: string;
  ipRestriction?: boolean;
  ipAddress?: string;
  autoAssign?: boolean;
  status?: "Active" | "Archive";
  projectAccess: IProjectAccess[];
}) => {
  const existingUser = await UserModel.findOne({ email: userData.email });
  if (existingUser) {
    throw new AppError("User with this email already exists", 400);
  }

  const existingUsername = await UserModel.findOne({ username: userData.username });
  if (existingUsername) {
    throw new AppError("User with this username already exists", 400);
  }

  const hashedPassword = await bcrypt.hash(userData.password, 12);

  const user = await UserModel.create({
    ...userData,
    password: hashedPassword,
    isSuperAdmin: false,
    status: userData.status || "Active",
  });

  // Sync to each enabled project
  for (const access of userData.projectAccess) {
    if (access.enabled) {
      await syncToProject("create", access.project, {
        email: userData.email,
        password: userData.password,
        firstName: userData.firstName,
        lastName: userData.lastName,
        username: userData.username,
        roleId: access.roleId,
        image: userData.image || "",
        ipRestriction: userData.ipRestriction || false,
        ipAddress: userData.ipAddress || "",
        autoAssign: userData.autoAssign || false,
        status: userData.status || "Active",
      });
    }
  }

  const userObj = user.toObject();
  const { password: _, ...userWithoutPassword } = userObj;
  return userWithoutPassword;
};

export const getUsers = async () => {
  const users = await UserModel.find({ isSuperAdmin: false }).select("-password");
  return users;
};

export const getUserById = async (id: string) => {
  const user = await UserModel.findById(id).select("-password");
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
};

export const updateUser = async (
  id: string,
  updateData: {
    firstName?: string;
    lastName?: string;
    username?: string;
    image?: string;
    ipRestriction?: boolean;
    ipAddress?: string;
    autoAssign?: boolean;
    status?: "Active" | "Archive";
    projectAccess?: IProjectAccess[];
    password?: string;
  }
) => {
  const user = await UserModel.findById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  // Check username uniqueness if changing
  if (updateData.username && updateData.username !== user.username) {
    const existingUsername = await UserModel.findOne({ username: updateData.username });
    if (existingUsername) {
      throw new AppError("User with this username already exists", 400);
    }
  }

  const oldProjectAccess = [...user.projectAccess];
  const plainPassword = updateData.password;

  if (updateData.password) {
    updateData.password = await bcrypt.hash(updateData.password, 12);
  }

  Object.assign(user, updateData);
  await user.save();

  // Handle project access changes
  if (updateData.projectAccess) {
    for (const newAccess of updateData.projectAccess) {
      const oldAccess = oldProjectAccess.find((a) => a.project === newAccess.project);

      if (!oldAccess && newAccess.enabled) {
        // New project access - create in project
        await syncToProject("create", newAccess.project, {
          email: user.email,
          password: plainPassword || "temp-password",
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username,
          roleId: newAccess.roleId,
          image: user.image || "",
          ipRestriction: user.ipRestriction || false,
          ipAddress: user.ipAddress || "",
          autoAssign: user.autoAssign || false,
          status: user.status || "Active",
        });
      } else if (oldAccess && !newAccess.enabled && oldAccess.enabled) {
        // Access revoked
        await syncToProject("revoke", newAccess.project, { email: user.email });
      } else if (oldAccess && newAccess.enabled) {
        // Update role and fields
        await syncToProject("update", newAccess.project, {
          email: user.email,
          roleId: newAccess.roleId,
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username,
          image: user.image || "",
          ipRestriction: user.ipRestriction || false,
          ipAddress: user.ipAddress || "",
          autoAssign: user.autoAssign || false,
          status: user.status || "Active",
        });
      }
    }
  }

  const userObj = user.toObject();
  const { password: _, ...userWithoutPassword } = userObj;
  return userWithoutPassword;
};

export const deactivateUser = async (id: string) => {
  const user = await UserModel.findById(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  user.status = "Archive";
  await user.save();

  // Revoke access from all projects
  for (const access of user.projectAccess) {
    if (access.enabled) {
      await syncToProject("revoke", access.project, { email: user.email });
    }
  }

  return { message: "User deactivated successfully" };
};
