import expressAsyncHandler from "express-async-handler";
import { Contact } from "../schema/model.js";
import throwError from "../utils/throwError.js";

// public route (no login needed), anyone can send a message from the Contact page
export const sendMessage = expressAsyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !name.trim()) throwError(res, 400, "Name is required");
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) throwError(res, 400, "Please enter a valid email");
  if (!message || message.trim().length < 10) throwError(res, 400, "Message must be at least 10 characters");

  await Contact.create({
    name: name.trim(),
    email: email,
    subject: subject || "General",
    message: message.trim(),
  });

  res.status(201).json({
    success: true,
    message: "Thank you! Your message was sent.",
    result: null,
  });
});
