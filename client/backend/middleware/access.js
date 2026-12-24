import protect from "./authMiddleware.js";

export const adminOnly = [
  protect,
  (req, res, next) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Administrator access required" });
    }
    next();
  },
];

export function ownAccount(req, res, next) {
  if (req.params.userId !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: "Access denied" });
  }
  next();
}
