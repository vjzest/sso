import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import AppError from "../utils/AppError";
import catchAsync from "../utils/catchAsync";
import { UserModel } from "../models";

export interface AuthenticatedRequest extends Request {
  user?: any;
}

export const protect = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    let token;
    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(new AppError("You are not logged in!", 401));
    }

    try {
      const decoded = jwt.verify(token, config.jwt.secret) as { id: string };
      const user = await UserModel.findById(decoded.id).select("-password");

      if (!user || user.status !== "Active") {
        return next(new AppError("User no longer exists or is inactive", 401));
      }

      req.user = user;
      next();
    } catch (error) {
      return next(new AppError("Invalid token", 401));
    }
  }
);

export const superAdminOnly = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user?.isSuperAdmin) {
      return next(new AppError("Access denied. SuperAdmin only.", 403));
    }
    next();
  }
);

export const validateSSOApiKey = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const apiKey = req.headers["x-sso-api-key"] as string;

    if (!apiKey || apiKey !== config.ssoApiKey) {
      return next(new AppError("Invalid SSO API key", 401));
    }

    next();
  }
);
