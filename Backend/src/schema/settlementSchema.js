import { Schema } from "mongoose";

const settlementSchema = Schema({
  groupId: {
    type: Schema.Types.ObjectId,
    ref: "groups",
    required: [true, "groupId is required"],
  },
  paidBy: {
    type: Schema.Types.ObjectId,
    ref: "users",
    required: [true, "paidBy is required"],
  },
  paidTo: {
    type: Schema.Types.ObjectId,
    ref: "users",
    required: [true, "paidTo is required"],
  },
  // amount is in PAISA, just like the expense amount
  amount: {
    type: Number,
    required: [true, "amount is required"],
    min: [1, "amount must be greater than zero"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});
export default settlementSchema;
