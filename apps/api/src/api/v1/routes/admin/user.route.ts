import { Router } from "express";
import { protect, superAdminOnly } from "../../../../middleware/auth.middleware";
import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deactivateUser,
} from "../../controllers/admin/user.controller";

const router: Router = Router();

router.use(protect);
router.use(superAdminOnly);

router.route("/").get(getUsers).post(createUser);
router.route("/:id").get(getUserById).put(updateUser).delete(deactivateUser);

export default router;
