import { model } from "mongoose";
import userSchema from "./userSchema.js";
import groupSchema from "./groupSchema.js";
import expenseSchema from "./expenseSchema.js";
import settlementSchema from "./settlementSchema.js";
import contactSchema from "./contactSchema.js";

export const User = model("users", userSchema);
export const Group = model("groups", groupSchema);
export const Expense = model("expenses", expenseSchema);
export const Settlement = model("settlements", settlementSchema);
export const Contact = model("contacts", contactSchema);
