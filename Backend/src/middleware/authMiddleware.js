import jwt from "jsonwebtoken";
import expressAsyncHandler from "express-async-handler";
import { User } from "../schema/model.js";

// This runs BEFORE the controller on protected routes.
// The frontend sends:  Authorization: Bearer <token>
export const authMiddleware = expressAsyncHandler(async (req, res, next) => {
  const header = req.headers.authorization; // req.headers = extra info sent with the request

  if (!header || !header.startsWith("Bearer ")) {
    res.status(401);
    throw new Error("Please login first");
  }

  const token = header.split(" ")[1]; // "Bearer abc123" -> "abc123"

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET); // throws if token is fake or expired
  } catch (error) {
    res.status(401);
    throw new Error("Invalid or expired token, please login again");
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    res.status(401);
    throw new Error("User no longer exists");
  }

  req.userId = String(user._id); // controllers use this to know WHO is calling
  next(); // go to the next function (the controller)
});
