import { Request, Response } from "express";
import * as projectService from "../../services/admin/project.service";
import catchAsync from "../../../../utils/catchAsync";

export const getProjects = catchAsync(async (req: Request, res: Response) => {
  const projects = await projectService.getProjects();
  res.status(200).json({
    status: "success",
    data: { projects },
  });
});

export const getProjectBySlug = catchAsync(async (req: Request, res: Response) => {
  const project = await projectService.getProjectBySlug(req.params.slug as string);
  res.status(200).json({
    status: "success",
    data: { project },
  });
});

export const getProjectRoles = catchAsync(async (req: Request, res: Response) => {
  const roles = await projectService.getProjectRoles(
    req.params.slug as string,
    req.headers.authorization
  );
  res.status(200).json({
    status: "success",
    data: { roles },
  });
});
