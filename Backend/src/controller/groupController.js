import expressAsyncHandler from "express-async-handler";
import { Group, User, Expense } from "../schema/model.js";
import { getGroupForMember, getBalanceInfo } from "../utils/groupHelper.js";
import throwError from "../utils/throwError.js";

export const createGroup = expressAsyncHandler(async (req, res) => {
  const { name, description } = req.body;
  if (!name || !name.trim()) throwError(res, 400, "Group name is required");

  // the creator is the owner AND the first member
  const result = await Group.create({
    name: name.trim(),
    description: description,
    createdBy: req.userId,
    members: [req.userId],
  });

  res.status(201).json({
    success: true,
    message: "Group created successfully",
    result: result,
  });
});

// only the groups where I am a member
export const readGroups = expressAsyncHandler(async (req, res) => {
  const groups = await Group.find({ members: req.userId }).sort({ createdAt: -1 });

  // add the total expense of every group (for the dashboard)
  const result = [];
  for (const group of groups) {
    const expenses = await Expense.find({ groupId: group._id });
    let totalExpense = 0;
    expenses.forEach((e) => {
      totalExpense += e.amount;
    });
    result.push({ ...group.toObject(), totalExpense: totalExpense });
  }

  res.status(200).json({
    success: true,
    message: "Groups read successfully",
    result: result,
  });
});

export const readSpecificGroup = expressAsyncHandler(async (req, res) => {
  // req.params.id = the :id written in the URL
  const group = await getGroupForMember(res, req.params.id, req.userId);

  const result = await Group.findById(group._id)
    .populate("members", "name email")
    .populate("createdBy", "name");

  res.status(200).json({
    success: true,
    message: "Group read successfully",
    result: result,
  });
});

// only the owner can add members
export const addMember = expressAsyncHandler(async (req, res) => {
  const group = await getGroupForMember(res, req.params.id, req.userId);

  if (String(group.createdBy) !== req.userId) {
    throwError(res, 403, "Only the group owner can add members");
  }

  const { email } = req.body;
  if (!email) throwError(res, 400, "Email is required");

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throwError(res, 404, "No registered user with this email");

  const alreadyMember = group.members.some((m) => String(m) === String(user._id));
  if (alreadyMember) throwError(res, 400, "This user is already a member");

  group.members.push(user._id);
  await group.save();

  res.status(201).json({
    success: true,
    message: `${user.name} added to the group`,
    result: group,
  });
});

export const leaveGroup = expressAsyncHandler(async (req, res) => {
  const group = await getGroupForMember(res, req.params.id, req.userId);

  if (String(group.createdBy) === req.userId) {
    throwError(res, 400, "The owner cannot leave the group");
  }

  // leaving with unpaid money would break the calculation, so settle first
  const info = await getBalanceInfo(group);
  const mine = info.people[req.userId];
  if (mine && mine.balance !== 0) {
    throwError(res, 400, "Please settle your balance before leaving the group");
  }

  group.members.pull(req.userId);
  await group.save();

  res.status(200).json({
    success: true,
    message: "You left the group",
    result: {},
  });
});

export const readBalances = expressAsyncHandler(async (req, res) => {
  const group = await getGroupForMember(res, req.params.id, req.userId);
  const info = await getBalanceInfo(group);

  res.status(200).json({
    success: true,
    message: "Balances calculated successfully",
    result: {
      totalExpense: info.totalExpense,
      balances: info.balances,
      payments: info.payments,
    },
  });
});
