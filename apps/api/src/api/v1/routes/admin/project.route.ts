import { Router } from "express";
import { protect } from "../../../../middleware/auth.middleware";
import {
  getProjects,
  getProjectBySlug,
  getProjectRoles,
} from "../../controllers/admin/project.controller";

const router: Router = Router();

router.use(protect);

router.get("/", getProjects);
router.get("/:slug", getProjectBySlug);
router.get("/:slug/roles", getProjectRoles);

export default router;
