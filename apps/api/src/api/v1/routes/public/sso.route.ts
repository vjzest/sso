import { Router } from "express";
import {
  ssoLogin,
  selectProject,
  exchangeCode,
} from "../../controllers/public/sso-login.controller";
import { validateSSOApiKey } from "../../../../middleware/auth.middleware";

const router: Router = Router();

// Public endpoints (user login flow)
router.post("/login", ssoLogin);
router.post("/select-project", selectProject);

// Protected endpoint (called by project backends)
router.post("/exchange", validateSSOApiKey, exchangeCode);

export default router;
