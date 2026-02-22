import express from "express";
import { getUserCredits, getAllProjects, getProjectById, toggleProjectPublish } from "../controllers/usercontrollers";
import { protect } from "../middleware/auth";

const userRouter = express.Router();
userRouter.get("/credits",protect, getUserCredits);

userRouter.get("/projects",protect, getAllProjects);
userRouter.get("/projects/:projectId",protect, getProjectById);
userRouter.get("/publish/:projectId",protect, toggleProjectPublish);

export default userRouter;