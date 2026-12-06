import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    age: {
      type: Number,
      min: 1,
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },

    // Cloudinary image URL
    imageUrl: {
      type: String,
      default: "",
    },

    // Cloudinary public ID
    imagePublicId: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
