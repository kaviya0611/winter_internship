
import express from "express";
import User from "../Model/UserModel.js";
import checkrole from "../middleware/checkrole.js";

const router = express.Router();

// 1. GET - Display all users
router.get("/users", async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. POST - Add a new user
router.post("/users", async (req, res) => {
    try {
        const { name, email, age, role } = req.body;

        const newUser = new User({
            name,
            email,
            age,
            role
        });

        await newUser.save();

        res.status(201).json({
            message: "User added successfully",
            user: newUser
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 3. DELETE - Delete a user
router.delete("/users/:id",checkrole, async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);

        if (!deletedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
