import { Router } from "express";
import {
  addMember,
  createGroup,
  leaveGroup,
  readBalances,
  readGroups,
  readSpecificGroup,
} from "../controller/groupController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const groupRouter = Router();
//    "/" = localhost:8000/group

groupRouter.use(authMiddleware); // every group route needs a logged in user

groupRouter.route("/").post(createGroup).get(readGroups);
groupRouter.route("/:id").get(readSpecificGroup);
groupRouter.route("/:id/members").post(addMember);
groupRouter.route("/:id/leave").post(leaveGroup);
groupRouter.route("/:id/balances").get(readBalances);

export default groupRouter;
