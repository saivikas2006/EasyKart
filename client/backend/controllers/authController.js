import bcrypt from "bcrypt";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

function session(user, message) {
  const { _id, name, email, mobile, role } = user;
  return {
    success: true,
    message,
    token: generateToken(_id),
    user: { id: _id, name, email, mobile, role },
  };
}

export async function registerUser(req, res) {
  const { name, email, mobile, password } = req.body;
  if (![name, email, mobile, password].every((value) => typeof value === "string" && value.trim())) {
    return res.status(400).json({ success: false, message: "Please fill all fields" });
  }

  const existing = await User.exists({ $or: [{ email }, { mobile }] });
  if (existing) {
    return res.status(400).json({ success: false, message: "User already exists" });
  }

  const user = await User.create({
    name,
    email,
    mobile,
    password: await bcrypt.hash(password, 10),
  });
  res.status(201).json(session(user, "Registration Successful"));
}

export async function loginUser(req, res) {
  const { identifier, password } = req.body;
  if (typeof identifier !== "string" || typeof password !== "string") {
    return res.status(400).json({ success: false, message: "Enter your login details" });
  }

  const value = identifier.trim();
  const user = await User.findOne({
    $or: [{ email: value.toLowerCase() }, { mobile: value }],
  }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: "Invalid Credentials" });
  }
  res.json(session(user, "Login Successful"));
}
