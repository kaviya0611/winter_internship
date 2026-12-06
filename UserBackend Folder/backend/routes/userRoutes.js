import express from "express";
import bcrypt from "bcrypt";
import User from "../models/userModel.js";
import upload from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/checkRole.js";
import { sanitizeUser, uploadToCloudinary } from "../utils/userHelpers.js";

const router = express.Router();

// PROTECTED ROUTE: LOGGED-IN USER PROFILE (student or admin)
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: `Welcome ${req.user.name}! Your role is ${req.user.role}.`,
    user: sanitizeUser(req.user),
  });
});

// ROLE-BASED PROTECTED ROUTE: ADMIN STATS (admin only)
router.get("/admin/stats", protect, authorizeRoles("admin"), async (req, res) => {
  try {
    const [totalUsers, adminCount, studentCount] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "admin" }),
      User.countDocuments({ role: "student" }),
    ]);

    res.status(200).json({
      message: "Admin dashboard access granted",
      requestedBy: sanitizeUser(req.user),
      stats: {
        totalUsers,
        adminCount,
        studentCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// CREATE USER (ADMIN ONLY)
router.post("/", protect, authorizeRoles("admin"), upload.single("image"), async (req, res) => {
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

    const hashedPassword = await bcrypt.hash(password, 10);

    let imageUrl = "";
    let imagePublicId = "";

    // Upload image if provided
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      imageUrl = result.secure_url;
      imagePublicId = result.public_id;
      uploadedPublicId = result.public_id;
    }

    const userData = {
      name,
      email,
      password: hashedPassword,
      role,
      imageUrl,
      imagePublicId,
    };

    if (age !== undefined && age !== "") {
      userData.age = Number(age);
    }

    const user = await User.create(userData);

    res.status(201).json({
      message: "User created successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    // Clean up uploaded image if database operation fails
    if (uploadedPublicId) {
      await cloudinary.uploader.destroy(uploadedPublicId);
    }

    res.status(400).json({
      message: error.message,
    });
  }
});

// GET ALL USERS (PROTECTED)
router.get("/", protect, async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET SINGLE USER (PROTECTED)
router.get("/:id", protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({
      message: "Invalid user ID",
    });
  }
});

// UPDATE USER (PROTECTED: SELF OR ADMIN)
router.put("/:id", protect, upload.single("image"), async (req, res) => {
  let newPublicId;

  try {
    if (req.user._id.toString() !== req.params.id && req.user.role !== "admin") {
      return res.status(403).json({
        message: "You can only update your own account unless you are an admin",
      });
    }

    const { name, email, password, age, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (age !== undefined && age !== "") user.age = Number(age);

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({
          message: "Password must be at least 6 characters long",
        });
      }
      user.password = await bcrypt.hash(password, 10);
    }

    // Only admins can change roles
    if (role !== undefined && req.user.role === "admin") {
      user.role = role;
    }

    const oldPublicId = user.imagePublicId;

    // Replace image only if a new image is uploaded
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      newPublicId = result.public_id;
      user.imageUrl = result.secure_url;
      user.imagePublicId = result.public_id;
    }

    await user.save();

    // Delete old image only after successful database save
    if (req.file && oldPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId);
      } catch (deleteError) {
        console.error("Old image deletion failed:", deleteError);
      }
    }

    res.status(200).json({
      message: "User updated successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    // Clean up newly uploaded image if update fails
    if (newPublicId) {
      try {
        await cloudinary.uploader.destroy(newPublicId);
      } catch (deleteError) {
        console.error(deleteError);
      }
    }

    res.status(400).json({
      message: error.message,
    });
  }
});

// DELETE USER (PROTECTED + ADMIN ONLY)
router.delete("/:id", protect, authorizeRoles("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Delete image from Cloudinary
    if (user.imagePublicId) {
      await cloudinary.uploader.destroy(user.imagePublicId);
    }

    // Delete user from MongoDB
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
});

export default router;
