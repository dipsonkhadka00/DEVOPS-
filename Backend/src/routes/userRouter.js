import { Router } from "express";
import {
  changePassword,
  login,
  readMe,
  readSummary,
  signup,
  updateMe,
} from "../controller/userController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const userRouter = Router();
//    "/" = localhost:8000/user

// public
userRouter.route("/signup").post(signup);
userRouter.route("/login").post(login);

// needs login (authMiddleware is written inside each route, because signup/login above must stay public)
userRouter.route("/me").get(authMiddleware, readMe).patch(authMiddleware, updateMe);
userRouter.route("/password").patch(authMiddleware, changePassword);
userRouter.route("/summary").get(authMiddleware, readSummary);

export default userRouter;
