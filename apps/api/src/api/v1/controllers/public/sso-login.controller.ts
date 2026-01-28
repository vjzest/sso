import { Request, Response } from "express";
import catchAsync from "../../../../utils/catchAsync";
import * as ssoLoginService from "../../services/public/sso-login.service";

/**
 * POST /api/v1/sso/login
 * Validate credentials and return accessible projects
 */
export const ssoLogin = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const result = await ssoLoginService.ssoLogin(email, password);

  res.status(200).json({
    status: "success",
    data: result,
  });
});

/**
 * POST /api/v1/sso/select-project
 * Generate SSO code and return redirect URL
 */
export const selectProject = catchAsync(async (req: Request, res: Response) => {
  const { email, projectSlug } = req.body;
  const result = await ssoLoginService.selectProject(email, projectSlug);

  res.status(200).json({
    status: "success",
    data: result,
  });
});

/**
 * POST /api/v1/sso/exchange
 * Exchange SSO code for user data (called by project backends)
 * Protected by SSO API key
 */
export const exchangeCode = catchAsync(async (req: Request, res: Response) => {
  const { code } = req.body;
  const result = await ssoLoginService.exchangeCode(code);

  res.status(200).json({
    status: "success",
    data: result,
  });
});
