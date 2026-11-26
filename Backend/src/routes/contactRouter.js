import { Router } from "express";
import { sendMessage } from "../controller/contactController.js";

const contactRouter = Router();
//    "/" = localhost:8000/contact   (no authMiddleware, it is a public page)

contactRouter.route("/").post(sendMessage);

export default contactRouter;
