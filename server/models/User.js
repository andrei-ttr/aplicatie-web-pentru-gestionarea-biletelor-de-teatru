import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    nume: {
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
    parola: {
      type: String,
      required: true,
    },
    rol: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    stripeCustomerId: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);