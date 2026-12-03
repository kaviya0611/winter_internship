import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import upload from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";
import { protect } from "../middleware/authMiddleware.js";
import {
  cookieOptions,
  clearCookieOptions,
  sanitizeUser,
  uploadToCloudinary,
} from "../utils/userHelpers.js";

const router = express.Router();

// REGISTER NEW USER
router.post("/register", upload.single("image"), async (req, res) => {
  let uploadedPublicId;

  try {
    const { name, email, password, age, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "A user with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let imageUrl = "";
    let imagePublicId = "";

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      imageUrl = result.secure_url;
      imagePublicId = result.public_id;
      uploadedPublicId = result.public_id;
    }

    const userData = {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: role || "student",
      imageUrl,
      imagePublicId,
    };

    if (age !== undefined && age !== "") {
      userData.age = Number(age);
    }

    const user = await User.create(userData);

    res.status(201).json({
      message: "User registered successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (uploadedPublicId) {
      await cloudinary.uploader.destroy(uploadedPublicId);
    }

    res.status(400).json({
      message: error.message,
    });
  }
});

// LOGIN USER & STORE JWT IN HTTPONLY COOKIE
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user || !user.password) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.cookie("token", token, cookieOptions);

    res.status(200).json({
      message: "Login successful",
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// IDENTIFY LOGGED-IN USER (PROTECTED)
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    user: sanitizeUser(req.user),
  });
});

// LOGOUT BY CLEARING HTTPONLY COOKIE
router.post("/logout", (req, res) => {
  res.clearCookie("token", clearCookieOptions);
  res.status(200).json({
    message: "Logged out successfully",
  });
});

export default router;
