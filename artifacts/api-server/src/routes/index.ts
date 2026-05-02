import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import startupsRouter from "./startups";
import connectionsRouter from "./connections";
import messagesRouter from "./messages";
import interestsRouter from "./interests";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/startups", startupsRouter);
router.use("/connections", connectionsRouter);
router.use("/messages", messagesRouter);
router.use("/interests", interestsRouter);
router.use("/dashboard", dashboardRouter);

export default router;
