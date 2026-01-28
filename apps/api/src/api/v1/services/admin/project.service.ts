import axios from "axios";
import config, { PROJECTS, ProjectSlug } from "../../../../config";
import AppError from "../../../../utils/AppError";

export const getProjects = async () => {
  return Object.values(PROJECTS);
};

export const getProjectBySlug = async (slug: string) => {
  const project = PROJECTS[slug as ProjectSlug];
  if (!project) {
    return null;
  }
  return project;
};

export const getProjectRoles = async (slug: string, token?: string) => {
  const project = PROJECTS[slug as ProjectSlug];
  if (!project) {
    throw new Error(`Project ${slug} not found`);
  }

  try {
    const headers: Record<string, string> = {
      "x-sso-api-key": config.ssoApiKey,
    };

    if (token) {
      headers["Authorization"] = token;
    }

    const response = await axios.get(`${project.apiUrl}/api/v1/admin/sso/roles`, {
      headers,
    });
    return response.data;
  } catch (error: any) {
    console.error(`Failed to fetch roles from ${slug}:`, error.message);
    if (error.response) {
       throw new AppError(error.response.data?.message || `Failed to fetch roles from ${slug}`, error.response.status);
    }
    throw new Error(`Failed to fetch roles from ${slug}`);
  }
};
