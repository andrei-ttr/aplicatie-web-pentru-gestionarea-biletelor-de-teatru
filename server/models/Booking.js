import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    showId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Show",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    codRezervare: {
      type: String,
      required: true,
      unique: true,
    },
    titluSpectacol: {
      type: String,
      required: true,
      trim: true,
    },
    locatie: {
      type: String,
      required: true,
      trim: true,
    },
    data: {
      type: String,
      required: true,
      trim: true,
    },
    ora: {
      type: String,
      required: true,
      trim: true,
    },
    locuri: {
      type: [String],
      required: true,
    },
    pretBilet: {
      type: Number,
      required: true,
    },
    total: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;