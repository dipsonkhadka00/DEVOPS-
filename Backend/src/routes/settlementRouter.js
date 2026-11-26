import { Router } from "express";
import { createSettlement, readGroupSettlements, readMySettlements } from "../controller/settlementController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const settlementRouter = Router();
//    "/" = localhost:8000/settlement

settlementRouter.use(authMiddleware);

settlementRouter.route("/").post(createSettlement);
settlementRouter.route("/group/:groupId").get(readGroupSettlements);
settlementRouter.route("/mine").get(readMySettlements);

export default settlementRouter;
