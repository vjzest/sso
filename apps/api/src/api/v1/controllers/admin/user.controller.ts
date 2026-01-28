import { Request, Response } from "express";
import * as userService from "../../services/admin/user.service";
import catchAsync from "../../../../utils/catchAsync";

export const createUser = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({
    status: "success",
    data: { user },
  });
});

export const getUsers = catchAsync(async (req: Request, res: Response) => {
  const users = await userService.getUsers();
  res.status(200).json({
    status: "success",
    data: { users },
  });
});

export const getUserById = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.getUserById(req.params.id as string);
  res.status(200).json({
    status: "success",
    data: { user },
  });
});

export const updateUser = catchAsync(async (req: Request, res: Response) => {
  const user = await userService.updateUser(req.params.id as string, req.body);
  res.status(200).json({
    status: "success",
    data: { user },
  });
});

export const deactivateUser = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.deactivateUser(req.params.id as string);
  res.status(200).json({
    status: "success",
    data: result,
  });
});
