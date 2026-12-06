
import mongoose from "mongoose";

// Create User Schema
const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    age: {
        type: Number,
        required: true
    },

    role: {
        type: String,
        required: true,
        default: "student"
    }

});

// Create User Model
const User = mongoose.model("User", userSchema);

export default User;
