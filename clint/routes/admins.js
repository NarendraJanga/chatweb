const express = require("express");
const router = express.Router();
const Admin = require("../models/Admin");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "devsecret";

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await Admin.findOne({ email });
    if (existing) return res.status(400).json({ message: "Admin already exists" });

    const admin = await Admin.create({ name, email, password, role: "admin" });
    const token = jwt.sign({ id: admin._id, role: "admin" }, JWT_SECRET);

    res.json({ token, admin });
  } catch (err) {
    res.status(500).json({ message: "Admin registration failed" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ id: admin._id, role: "admin" }, JWT_SECRET);
    res.json({ token, admin });
  } catch (err) {
    res.status(500).json({ message: "Admin login failed" });
  }
});

// Get first admin (for users)
router.get("/first", async (req, res) => {
  try {
    const admin = await Admin.findOne();
    if (!admin) return res.status(404).json({ message: "No admin found" });
    res.json(admin);
  } catch (err) {
    res.status(500).json({ message: "Error fetching admin" });
  }
});

// Get all users (for admin dashboard)
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error fetching users" });
  }
});

module.exports = router;
