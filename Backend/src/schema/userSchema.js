import { Schema } from "mongoose";

const userSchema = Schema({
  name: {
    type: String,
    required: [true, "name is required"],
  },
  email: {
    type: String,
    required: [true, "email is required"],
    unique: true, // MongoDB will refuse two users with the same email
    lowercase: true,
  },
  password: {
    type: String,
    required: [true, "password is required"], // this stores the HASHED password
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
export default userSchema;
