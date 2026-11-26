import { Schema } from "mongoose";

// messages sent from the public Contact page
const contactSchema = Schema({
  name: {
    type: String,
    required: [true, "name is required"],
  },
  email: {
    type: String,
    required: [true, "email is required"],
    lowercase: true,
  },
  subject: {
    type: String,
    default: "General",
  },
  message: {
    type: String,
    required: [true, "message is required"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
export default contactSchema;
