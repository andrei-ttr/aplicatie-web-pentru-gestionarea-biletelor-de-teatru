import mongoose from "mongoose";

export async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Conectat la MongoDB");
  } catch (error) {
    console.error("Eroare la conectarea MongoDB:", error.message);
    process.exit(1);
  }
}