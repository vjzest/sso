import { Router } from "express";
import authRouter from "./routes/public/auth.route";
import ssoRouter from "./routes/public/sso.route";
import userRouter from "./routes/admin/user.route";
import projectRouter from "./routes/admin/project.route";

const mainRouter: Router = Router();

mainRouter.use("/auth", authRouter);
mainRouter.use("/sso", ssoRouter);
mainRouter.use("/users", userRouter);
mainRouter.use("/projects", projectRouter);

export default mainRouter;
