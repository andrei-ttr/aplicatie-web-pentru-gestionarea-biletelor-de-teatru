import mongoose from "mongoose";

const showAvailabilitySchema = new mongoose.Schema(
  {
    showId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Show",
      required: true,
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
    occupiedSeats: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

showAvailabilitySchema.index(
  { showId: 1, data: 1, ora: 1 },
  { unique: true }
);

const ShowAvailability = mongoose.model(
  "ShowAvailability",
  showAvailabilitySchema
);

export default ShowAvailability;