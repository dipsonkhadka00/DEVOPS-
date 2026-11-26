import expressAsyncHandler from "express-async-handler";
import mongoose from "mongoose";
import { Expense, Group } from "../schema/model.js";
import { getGroupForMember } from "../utils/groupHelper.js";
import { toPaisa, splitEqually } from "../utils/balanceCalc.js";
import throwError from "../utils/throwError.js";

const categories = ["Food", "Transportation", "Accommodation", "Shopping", "Entertainment", "Other"];

// Checks the form data and gives back clean data (amount already changed to paisa).
// Used by both create and update so the rules are written only once.
const checkExpenseData = (res, body, group) => {
  const { title, amount, category, paidBy, splitBetween, description, expenseDate } = body;
  const memberIds = group.members.map((m) => String(m));

  if (!title || !title.trim()) throwError(res, 400, "Title is required");

  const paisa = toPaisa(amount);
  if (paisa === null) throwError(res, 400, "Amount must be a number with at most 2 decimals");
  if (paisa <= 0) throwError(res, 400, "Amount must be greater than zero");

  if (!categories.includes(category)) throwError(res, 400, "Please choose a valid category");

  if (!memberIds.includes(String(paidBy))) throwError(res, 400, "Paid by must be a group member");

  if (!Array.isArray(splitBetween) || splitBetween.length === 0) {
    throwError(res, 400, "Choose at least one member to split with");
  }
  const uniqueIds = new Set(splitBetween.map((id) => String(id)));
  if (uniqueIds.size !== splitBetween.length) throwError(res, 400, "Duplicate members in split");
  for (const id of uniqueIds) {
    if (!memberIds.includes(id)) throwError(res, 400, "Everyone in the split must be a group member");
  }

  const date = expenseDate ? new Date(expenseDate) : new Date();
  if (isNaN(date.getTime())) throwError(res, 400, "Invalid date");

  return {
    title: title.trim(),
    amount: paisa,
    category: category,
    paidBy: paidBy,
    splitBetween: splitBetween,
    description: description,
    expenseDate: date,
  };
};

// finds an expense and checks that I belong to its group
const getExpenseForMember = async (res, expenseId, userId) => {
  if (!mongoose.isValidObjectId(expenseId)) throwError(res, 400, "Invalid expense id");

  const expense = await Expense.findById(expenseId);
  if (!expense) throwError(res, 404, "Expense not found");

  const group = await getGroupForMember(res, expense.groupId, userId);
  return { expense, group };
};

// only the person who added the expense or the group owner can change it
const checkCanChange = (res, expense, group, userId) => {
  const isCreator = String(expense.createdBy) === userId;
  const isOwner = String(group.createdBy) === userId;
  if (!isCreator && !isOwner) {
    throwError(res, 403, "Only the person who added this expense or the group owner can change it");
  }
};

export const createExpense = expressAsyncHandler(async (req, res) => {
  const group = await getGroupForMember(res, req.body.groupId, req.userId);
  const data = checkExpenseData(res, req.body, group);

  const result = await Expense.create({
    ...data,
    groupId: group._id,
    createdBy: req.userId,
  });

  res.status(201).json({
    success: true,
    message: "Expense created successfully",
    result: result,
  });
});

export const readGroupExpenses = expressAsyncHandler(async (req, res) => {
  const group = await getGroupForMember(res, req.params.groupId, req.userId);

  const result = await Expense.find({ groupId: group._id })
    .sort({ expenseDate: -1, createdAt: -1 })
    .populate("paidBy", "name");

  res.status(200).json({
    success: true,
    message: "Expenses read successfully",
    result: result,
  });
});

// latest 5 expenses from all my groups (dashboard "recent activity")
export const readRecentExpenses = expressAsyncHandler(async (req, res) => {
  const groups = await Group.find({ members: req.userId });
  const groupIds = groups.map((g) => g._id);

  const result = await Expense.find({ groupId: { $in: groupIds } })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("paidBy", "name")
    .populate("groupId", "name");

  res.status(200).json({
    success: true,
    message: "Recent expenses read successfully",
    result: result,
  });
});

export const readSpecificExpense = expressAsyncHandler(async (req, res) => {
  const { expense } = await getExpenseForMember(res, req.params.id, req.userId);

  const result = await Expense.findById(expense._id)
    .populate("paidBy", "name")
    .populate("splitBetween", "name");

  // the share of every person, so the frontend can show "who pays how much"
  const shares = splitEqually(expense.amount, expense.splitBetween);

  res.status(200).json({
    success: true,
    message: "Expense read successfully",
    result: { ...result.toObject(), shares: shares },
  });
});

export const updateExpense = expressAsyncHandler(async (req, res) => {
  const { expense, group } = await getExpenseForMember(res, req.params.id, req.userId);
  checkCanChange(res, expense, group, req.userId);

  const data = checkExpenseData(res, req.body, group);

  // the groupId can never be changed, so an expense cannot jump to another group
  const result = await Expense.findByIdAndUpdate(req.params.id, data, {
    new: true,
  });

  res.status(200).json({
    success: true,
    message: "Expense updated successfully",
    result: result,
  });
});

export const deleteExpense = expressAsyncHandler(async (req, res) => {
  const { expense, group } = await getExpenseForMember(res, req.params.id, req.userId);
  checkCanChange(res, expense, group, req.userId);

  const result = await Expense.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: "Expense deleted successfully",
    result: result,
  });
});

// Activity page: every expense of every group I am in (newest first)
export const readAllMyExpenses = expressAsyncHandler(async (req, res) => {
  const groups = await Group.find({ members: req.userId });
  const groupIds = groups.map((g) => g._id);

  const result = await Expense.find({ groupId: { $in: groupIds } })
    .sort({ expenseDate: -1, createdAt: -1 })
    .limit(200)
    .populate("paidBy", "name")
    .populate("groupId", "name");

  res.status(200).json({
    success: true,
    message: "All expenses read successfully",
    result: result,
  });
});
