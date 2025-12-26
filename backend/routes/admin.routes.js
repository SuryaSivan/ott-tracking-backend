const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

const router = express.Router();

/* GET USERS */
router.get("/users", auth, role("ADMIN"), async (req, res) => {
  const users = await User.find({}, "-password");
  res.json(users);
});

/* DELETE USER */
router.delete("/users/:id", auth, role("ADMIN"), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "Not found" });
  if (user.role === "ADMIN")
    return res.status(400).json({ message: "ADMIN protected" });

  await user.deleteOne();
  res.json({ message: "User deleted" });
});

/* RESET PASSWORD */
router.put(
  "/users/:id/reset-password",
  auth,
  role("ADMIN"),
  async (req, res) => {
    const hashed = await bcrypt.hash(req.body.password, 10);
    await User.findByIdAndUpdate(req.params.id, { password: hashed });
    res.json({ message: "Password reset" });
  }
);

module.exports = router;