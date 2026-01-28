import bcrypt from "bcryptjs";
import { UserModel, IUser, IProjectAccess } from "../../../../models";
import { PROJECTS, ProjectSlug } from "../../../../config";
import { setSSOCode, getSSOCode } from "../../../../utils/sso-code-store";
import AppError from "../../../../utils/AppError";

export interface SSOLoginResponse {
  user: {
    email: string;
    firstName: string;
    lastName: string;
    username: string;
  };
  projects: Array<{
    slug: string;
    name: string;
    roleId: string;
    adminUrl: string;
  }>;
  isSuperAdmin: boolean;
}

export interface SelectProjectResponse {
  redirectUrl: string;
}

export interface ExchangeCodeResponse {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  projectSlug: string;
  roleId: string;
}

/**
 * Validate user credentials and return accessible projects
 */
export const ssoLogin = async (
  email: string,
  password: string
): Promise<SSOLoginResponse> => {
  if (!email || !password) {
    throw new AppError("Please provide email and password", 400);
  }

  const user = await UserModel.findOne({ email, status: "Active" });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError("Incorrect email or password", 401);
  }

  // Get enabled projects (for all users including superAdmin)
  const accessibleProjects = user.projectAccess
    .filter((access: IProjectAccess) => access.enabled)
    .map((access: IProjectAccess) => {
      const project = PROJECTS[access.project as ProjectSlug];
      if (!project) return null;
      return {
        slug: project.slug,
        name: project.name,
        roleId: access.roleId,
        adminUrl: project.adminUrl,
      };
    })
    .filter(Boolean) as SSOLoginResponse["projects"];

  // SuperAdmin can have no projects but still access admin dashboard
  // Regular users must have at least one project
  if (!user.isSuperAdmin && accessibleProjects.length === 0) {
    throw new AppError("You don't have access to any projects", 403);
  }

  return {
    user: {
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
    },
    projects: accessibleProjects,
    isSuperAdmin: user.isSuperAdmin,
  };
};

/**
 * Generate SSO code for a selected project and return redirect URL
 */
export const selectProject = async (
  email: string,
  projectSlug: string
): Promise<SelectProjectResponse> => {
  const user = await UserModel.findOne({ email, status: "Active" });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const projectAccess = user.projectAccess.find(
    (access: IProjectAccess) => access.project === projectSlug && access.enabled
  );

  if (!projectAccess) {
    throw new AppError("You don't have access to this project", 403);
  }

  const project = PROJECTS[projectSlug as ProjectSlug];
  if (!project) {
    throw new AppError("Project not found", 404);
  }

  // Generate SSO code
  const code = setSSOCode({
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    projectSlug: projectSlug,
    roleId: projectAccess.roleId,
  });

  // Return redirect URL with code
  const redirectUrl = `${project.adminUrl}/sso/callback?code=${code}`;

  return { redirectUrl };
};

/**
 * Exchange SSO code for user data (called by project backends)
 */
export const exchangeCode = async (
  code: string
): Promise<ExchangeCodeResponse> => {
  const data = getSSOCode(code);

  if (!data) {
    throw new AppError("Invalid or expired SSO code", 401);
  }

  return {
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    username: data.username,
    projectSlug: data.projectSlug,
    roleId: data.roleId,
  };
};
