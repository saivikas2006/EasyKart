import User from "../models/User.js";

export const getAllUsers = async (req, res) => {
  const users = await User.find().sort({
    createdAt: -1,
  });

  res.json({ success: true, count: users.length, users });
};

export const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ success: false, message: "User Not Found" });
  }

  res.json({ success: true, user });
};

export const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  // Prevent deleting admin accounts
  if (user.role === "admin") {
    return res.status(403).json({ success: false, message: "Admin account cannot be deleted" });
  }

  await User.findByIdAndDelete(req.params.id);

  res.json({ success: true, message: "User deleted successfully" });
};
