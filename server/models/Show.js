import mongoose from "mongoose";

const showSchema = new mongoose.Schema(
  {
    titlu: { type: String, required: true },
    descriere: { type: String, required: true },
    gen: { type: String, required: true },
    durata: { type: String, required: true },
    locatie: { type: String, required: true },
    imagine: { type: String, required: true },
    dateDisponibile: [{ type: String }],
    oreDisponibile: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model("Show", showSchema);