import { Schema } from "mongoose";

const groupSchema = Schema({
  name: {
    type: String,
    required: [true, "group name is required"],
  },
  description: {
    type: String,
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "users",
    required: [true, "createdBy is required"],
  },
  members: [
    {
      type: Schema.Types.ObjectId,
      ref: "users",
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
export default groupSchema;
