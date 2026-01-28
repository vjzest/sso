import { Request, Response } from "express";
import catchAsync from "../../../../utils/catchAsync";
import { loginUser, createSuperAdmin } from "../../services/public/auth.service";
import { UserModel } from "../../../../models";

export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const { user, token } = await loginUser(email, password);
  res.status(200).json({
    status: "success",
    token,
    data: { user },
  });
});

export const setup = catchAsync(async (req: Request, res: Response) => {
  // Check if any superadmin exists
  const existingSuperAdmin = await UserModel.findOne({ isSuperAdmin: true });
  if (existingSuperAdmin) {
    res.status(400).json({
      status: "error",
      message: "Setup already completed. SuperAdmin exists.",
    });
    return;
  }

  const { user, token } = await createSuperAdmin(req.body);
  res.status(201).json({
    status: "success",
    token,
    data: { user },
  });
});

export const checkSetup = catchAsync(async (req: Request, res: Response) => {
  const existingSuperAdmin = await UserModel.findOne({ isSuperAdmin: true });
  res.status(200).json({
    status: "success",
    data: { setupComplete: !!existingSuperAdmin },
  });
});
