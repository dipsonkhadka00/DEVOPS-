import { Schema } from "mongoose";

const expenseSchema = Schema({
  title: {
    type: String,
    required: [true, "title is required"],
  },
  // IMPORTANT: amount is stored in PAISA (1 rupee = 100 paisa), always a whole number
  amount: {
    type: Number,
    required: [true, "amount is required"],
    min: [1, "amount must be greater than zero"],
  },
  category: {
    type: String,
    enum: ["Food", "Transportation", "Accommodation", "Shopping", "Entertainment", "Other"],
    default: "Other",
  },
  paidBy: {
    type: Schema.Types.ObjectId,
    ref: "users",
    required: [true, "paidBy is required"],
  },
  groupId: {
    type: Schema.Types.ObjectId,
    ref: "groups",
    required: [true, "groupId is required"],
  },
  splitBetween: [
    {
      type: Schema.Types.ObjectId,
      ref: "users",
    },
  ],
  description: {
    type: String,
  },
  expenseDate: {
    type: Date,
    default: Date.now,
  },
  // extra field: who added this expense (used for edit/delete permission)
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "users",
    required: [true, "createdBy is required"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
export default expenseSchema;
