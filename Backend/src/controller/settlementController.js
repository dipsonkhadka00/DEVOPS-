import expressAsyncHandler from "express-async-handler";
import { Settlement, Group } from "../schema/model.js";
import { getGroupForMember, getBalanceInfo } from "../utils/groupHelper.js";
import { toPaisa } from "../utils/balanceCalc.js";
import throwError from "../utils/throwError.js";

export const createSettlement = expressAsyncHandler(async (req, res) => {
  const { groupId, paidBy, paidTo, amount } = req.body;
  const group = await getGroupForMember(res, groupId, req.userId);

  const memberIds = group.members.map((m) => String(m));
  if (!memberIds.includes(String(paidBy)) || !memberIds.includes(String(paidTo))) {
    throwError(res, 400, "Both people must be members of this group");
  }
  if (String(paidBy) === String(paidTo)) {
    throwError(res, 400, "A settlement needs two different members");
  }

  const paisa = toPaisa(amount);
  if (paisa === null) throwError(res, 400, "Amount must be a number with at most 2 decimals");
  if (paisa <= 0) throwError(res, 400, "Amount must be greater than zero");

  // ---- the amount cannot be bigger than what is really owed ----
  // payer can pay at most what the payer owes, receiver can get at most what the receiver is owed
  const info = await getBalanceInfo(group);
  const payerBalance = info.people[String(paidBy)].balance;
  const receiverBalance = info.people[String(paidTo)].balance;

  if (payerBalance >= 0) throwError(res, 400, "The payer does not owe anything");
  if (receiverBalance <= 0) throwError(res, 400, "The receiver is not waiting for any money");

  const maxAmount = Math.min(-payerBalance, receiverBalance);
  if (paisa > maxAmount) {
    throwError(res, 400, `Amount is too high. The most you can record here is NPR ${maxAmount / 100}`);
  }

  const result = await Settlement.create({
    groupId: group._id,
    paidBy: paidBy,
    paidTo: paidTo,
    amount: paisa,
  });

  res.status(201).json({
    success: true,
    message: "Settlement recorded successfully",
    result: result,
  });
});

// there is no update or delete for settlements, the history must stay safe
export const readGroupSettlements = expressAsyncHandler(async (req, res) => {
  const group = await getGroupForMember(res, req.params.groupId, req.userId);

  const result = await Settlement.find({ groupId: group._id })
    .sort({ createdAt: -1 })
    .populate("paidBy", "name")
    .populate("paidTo", "name");

  res.status(200).json({
    success: true,
    message: "Settlements read successfully",
    result: result,
  });
});

// Payments page: every settlement in my groups that I sent or received
export const readMySettlements = expressAsyncHandler(async (req, res) => {
  const groups = await Group.find({ members: req.userId });
  const groupIds = groups.map((g) => g._id);

  const result = await Settlement.find({
    groupId: { $in: groupIds },
    $or: [{ paidBy: req.userId }, { paidTo: req.userId }],
  })
    .sort({ createdAt: -1 })
    .populate("paidBy", "name")
    .populate("paidTo", "name")
    .populate("groupId", "name");

  res.status(200).json({
    success: true,
    message: "My settlements read successfully",
    result: result,
  });
});
