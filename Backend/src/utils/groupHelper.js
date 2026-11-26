import mongoose from "mongoose";
import { Group, Expense, Settlement, User } from "../schema/model.js";
import { calculateBalances, suggestPayments } from "./balanceCalc.js";
import throwError from "./throwError.js";

// Finds the group AND checks that the logged in user is one of its members.
// Every group / expense / settlement controller calls this first.
export const getGroupForMember = async (res, groupId, userId) => {
  if (!mongoose.isValidObjectId(groupId)) {
    throwError(res, 400, "Invalid group id");
  }

  const group = await Group.findById(groupId);
  if (!group) {
    throwError(res, 404, "Group not found");
  }

  const isMember = group.members.some((memberId) => String(memberId) === String(userId));
  if (!isMember) {
    throwError(res, 403, "You are not a member of this group");
  }

  return group;
};

// Loads all expenses + settlements of a group and calculates every member's balance.
export const getBalanceInfo = async (group) => {
  const expenses = await Expense.find({ groupId: group._id });
  const settlements = await Settlement.find({ groupId: group._id });

  const people = calculateBalances(expenses, settlements, group.members);

  // we need names to show on the screen
  const users = await User.find({ _id: { $in: Object.keys(people) } }).select("name");
  const nameOf = {};
  users.forEach((u) => {
    nameOf[String(u._id)] = u.name;
  });

  const balances = Object.keys(people).map((id) => {
    return { userId: id, name: nameOf[id], ...people[id] };
  });

  const payments = suggestPayments(people).map((p) => {
    return { ...p, fromName: nameOf[p.from], toName: nameOf[p.to] };
  });

  let totalExpense = 0;
  expenses.forEach((e) => {
    totalExpense += e.amount;
  });

  return { balances, payments, totalExpense, people };
};
