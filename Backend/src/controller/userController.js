import expressAsyncHandler from "express-async-handler";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User, Group } from "../schema/model.js";
import { getBalanceInfo } from "../utils/groupHelper.js";
import throwError from "../utils/throwError.js";

// makes a token that contains the user id, valid for 7 days
const makeToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const signup = expressAsyncHandler(async (req, res) => {
  // req.body = the JSON the frontend sent
  const { name, email, password, confirmPassword } = req.body;

  // ---- validation ----
  if (!name || !name.trim()) throwError(res, 400, "Full name is required");
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) throwError(res, 400, "Please enter a valid email");
  if (!password || password.length < 6) throwError(res, 400, "Password must be at least 6 characters");
  if (password !== confirmPassword) throwError(res, 400, "Password and confirm password do not match");

  // ---- duplicate email ----
  const oldUser = await User.findOne({ email: email.toLowerCase() });
  if (oldUser) throwError(res, 409, "This email is already registered");

  // ---- hash the password (10 = how many times bcrypt scrambles it) ----
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase(),
    password: hashedPassword,
  });

  res.status(201).json({
    success: true,
    message: "Signup successful",
    result: {
      token: makeToken(user._id),
      user: { id: user._id, name: user.name, email: user.email }, // never send the password back
    },
  });
});

export const login = expressAsyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) throwError(res, 400, "Email and password are required");

  const user = await User.findOne({ email: email.toLowerCase() });
  // same message for "no user" and "wrong password" so nobody can guess which emails exist
  if (!user) throwError(res, 401, "Email or password is incorrect");

  const isMatch = await bcrypt.compare(password, user.password); // compares plain text with the hash
  if (!isMatch) throwError(res, 401, "Email or password is incorrect");

  res.status(200).json({
    success: true,
    message: "Login successful",
    result: {
      token: makeToken(user._id),
      user: { id: user._id, name: user.name, email: user.email },
    },
  });
});

// ---------- profile page ----------
export const readMe = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.userId).select("name email createdAt"); // no password
  const groupCount = await Group.countDocuments({ members: req.userId });

  res.status(200).json({
    success: true,
    message: "Profile read successfully",
    result: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt, groupCount: groupCount },
  });
});

export const updateMe = expressAsyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) throwError(res, 400, "Full name is required");

  const user = await User.findByIdAndUpdate(req.userId, { name: name.trim() }, { new: true });

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    result: { id: user._id, name: user.name, email: user.email },
  });
});

export const changePassword = expressAsyncHandler(async (req, res) => {
  const { oldPassword, newPassword, confirmPassword } = req.body;

  if (!oldPassword) throwError(res, 400, "Old password is required");
  if (!newPassword || newPassword.length < 6) throwError(res, 400, "New password must be at least 6 characters");
  if (newPassword !== confirmPassword) throwError(res, 400, "New password and confirm password do not match");

  const user = await User.findById(req.userId);
  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) throwError(res, 401, "Old password is incorrect");

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
    result: null,
  });
});

// ---------- "My Balances" page: my balance in EVERY group ----------
export const readSummary = expressAsyncHandler(async (req, res) => {
  const groups = await Group.find({ members: req.userId });

  const result = [];
  const payments = []; // suggested payments that involve me
  let totalOwedToMe = 0;
  let totalIOwe = 0;

  for (const group of groups) {
    const info = await getBalanceInfo(group); // same function the group Balance page uses
    const me = info.people[req.userId];

    if (me.balance > 0) totalOwedToMe += me.balance;
    if (me.balance < 0) totalIOwe += -me.balance;

    result.push({
      groupId: group._id,
      groupName: group.name,
      paid: me.paid,
      share: me.share,
      balance: me.balance,
    });

    info.payments.forEach((p) => {
      if (p.from === req.userId || p.to === req.userId) {
        payments.push({ ...p, groupId: group._id, groupName: group.name });
      }
    });
  }

  res.status(200).json({
    success: true,
    message: "Summary read successfully",
    result: { groups: result, payments: payments, totalOwedToMe: totalOwedToMe, totalIOwe: totalIOwe },
  });
});
