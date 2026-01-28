import { Router } from "express";
import { login, setup, checkSetup } from "../../controllers/public/auth.controller";

const router: Router = Router();

router.post("/login", login);
router.post("/setup", setup);
router.get("/setup", checkSetup);

export default router;
