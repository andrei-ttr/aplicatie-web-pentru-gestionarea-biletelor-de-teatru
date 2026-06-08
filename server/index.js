import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./db.js";
import Show from "./models/Show.js";
import Booking from "./models/Booking.js";
import User from "./models/User.js";
import path from "path";
import fs from "fs";
import multer from "multer";
import { fileURLToPath } from "url";
import Stripe from "stripe";
import ShowAvailability from "./models/ShowAvailability.js";


dotenv.config();

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, "uploads");

function generateAllSeats() {
  const rows = ["A", "B", "C", "D", "E"];
  const seatsPerRow = 8;
  const allSeats = [];

  for (const row of rows) {
    for (let i = 1; i <= seatsPerRow; i += 1) {
      allSeats.push(`${row}${i}`);
    }
  }

  return allSeats;
}

function shuffleArray(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function generateRandomOccupiedSeats() {
  const allSeats = generateAllSeats();
  const shuffledSeats = shuffleArray(allSeats);
  const randomCount = Math.floor(Math.random() * 8) + 3;
  return shuffledSeats.slice(0, randomCount);
}

function generateBookingCode() {
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `CRT-${randomPart}`;
}

async function generateUniqueBookingCode() {
  let code;
  let exists = true;

  while (exists) {
    code = generateBookingCode();
    const existingBooking = await Booking.findOne({ codRezervare: code });
    exists = !!existingBooking;
  }

  return code;
}

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use("/uploads", express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = path.extname(file.originalname);
    cb(null, `show-${uniqueSuffix}${extension}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Fișierul trebuie să fie o imagine."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

function isLocalUploadImage(imagePath) {
  if (!imagePath || typeof imagePath !== "string") return false;
  return imagePath.includes("/uploads/");
}

function getLocalUploadFilePath(imagePath) {
  if (!isLocalUploadImage(imagePath)) return null;

  const filename = imagePath.split("/uploads/")[1];
  if (!filename) return null;

  return path.join(uploadsDir, filename);
}

function deleteLocalUploadFile(imagePath) {
  const filePath = getLocalUploadFilePath(imagePath);

  if (!filePath) return;

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

async function getOrCreateStripeCustomer(userId) {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("Utilizatorul nu a fost găsit.");
  }

  if (user.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  const customer = await stripe.customers.create({
    name: user.nume,
    email: user.email,
    metadata: {
      userId: user._id.toString(),
    },
  });

  user.stripeCustomerId = customer.id;
  await user.save();

  return customer.id;
}

app.use(cors());
app.use(express.json());

app.get("/api/shows", async (req, res) => {
  try {
    const shows = await Show.find().sort({ createdAt: 1 });
    res.json(shows);
  } catch (error) {
    res.status(500).json({ message: "Eroare la preluarea spectacolelor" });
  }
});

app.get("/api/shows/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID invalid" });
    }

    const show = await Show.findById(id);

    if (!show) {
      return res.status(404).json({ message: "Spectacolul nu a fost găsit" });
    }

    res.json(show);
  } catch (error) {
    res.status(500).json({ message: "Eroare la preluarea spectacolului" });
  }
});

app.post("/api/admin/shows", async (req, res) => {
  try {
    const {
      titlu,
      descriere,
      gen,
      durata,
      locatie,
      imagine,
      dateDisponibile,
      oreDisponibile,
    } = req.body;

    if (
      !titlu ||
      !descriere ||
      !gen ||
      !durata ||
      !locatie ||
      !imagine ||
      !Array.isArray(dateDisponibile) ||
      !Array.isArray(oreDisponibile)
    ) {
      return res.status(400).json({ message: "Date incomplete pentru spectacol." });
    }

    const show = await Show.create({
      titlu,
      descriere,
      gen,
      durata,
      locatie,
      imagine,
      dateDisponibile,
      oreDisponibile,
    });

    res.status(201).json(show);
  } catch (error) {
    res.status(500).json({ message: "Eroare la crearea spectacolului." });
  }
});

app.put("/api/admin/shows/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID invalid." });
    }

    const existingShow = await Show.findById(id);

    if (!existingShow) {
      return res.status(404).json({ message: "Spectacolul nu a fost găsit." });
    }

    const oldImage = existingShow.imagine;
    const newImage = req.body.imagine;

    const updatedShow = await Show.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedShow) {
      return res.status(404).json({ message: "Spectacolul nu a fost găsit." });
    }

    const validSlots = [];

    for (const dataItem of updatedShow.dateDisponibile || []) {
      for (const oraItem of updatedShow.oreDisponibile || []) {
        validSlots.push({
          data: dataItem,
          ora: oraItem,
        });
      }
    }

    const existingAvailabilities = await ShowAvailability.find({
      showId: updatedShow._id,
    });

    for (const availability of existingAvailabilities) {
      const stillValid = validSlots.some(
        (slot) =>
          slot.data === availability.data && slot.ora === availability.ora
      );

      if (!stillValid) {
        await ShowAvailability.findByIdAndDelete(availability._id);
      }
    }

    if (
      oldImage &&
      newImage &&
      oldImage !== newImage &&
      isLocalUploadImage(oldImage)
    ) {
      deleteLocalUploadFile(oldImage);
    }

    res.json(updatedShow);
  } catch (error) {
    res.status(500).json({ message: "Eroare la actualizarea spectacolului." });
  }
});

app.delete("/api/admin/shows/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID invalid." });
    }

    const show = await Show.findById(id);

    if (!show) {
      return res.status(404).json({ message: "Spectacolul nu a fost găsit." });
    }

    const existingBookings = await Booking.countDocuments({ showId: id });

    if (existingBookings > 0) {
      return res.status(400).json({
        message:
          "Spectacolul nu poate fi șters deoarece are rezervări asociate.",
      });
    }

    const imageToDelete = show.imagine;

    await Show.findByIdAndDelete(id);
    await ShowAvailability.deleteMany({ showId: id });

    if (isLocalUploadImage(imageToDelete)) {
      deleteLocalUploadFile(imageToDelete);
    }

    res.json({ message: "Spectacolul a fost șters cu succes." });
  } catch (error) {
    res.status(500).json({ message: "Eroare la ștergerea spectacolului." });
  }
});

app.post("/api/admin/upload-image", upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Nu a fost trimisă nicio imagine." });
    }

    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    res.status(201).json({
      message: "Imagine încărcată cu succes.",
      imageUrl,
    });
  } catch (error) {
    res.status(500).json({ message: "Eroare la încărcarea imaginii." });
  }
});

app.post("/api/bookings", async (req, res) => {
  try {
    const {
      showId,
      userId,
      titluSpectacol,
      locatie,
      data,
      ora,
      locuri,
      pretBilet,
      total,
    } = req.body;

    if (
      !showId ||
      !userId ||
      !titluSpectacol ||
      !locatie ||
      !data ||
      !ora ||
      !Array.isArray(locuri) ||
      !locuri.length ||
      pretBilet == null ||
      total == null
    ) {
      return res.status(400).json({ message: "Date incomplete pentru rezervare." });
    }

    const codRezervare = await generateUniqueBookingCode();

    const booking = await Booking.create({
      showId,
      userId,
      codRezervare,
      titluSpectacol,
      locatie,
      data,
      ora,
      locuri,
      pretBilet,
      total,
      status: "pending",
    });

    let availability = await ShowAvailability.findOne({
      showId,
      data,
      ora,
    });

    if (!availability) {
      availability = await ShowAvailability.create({
        showId,
        data,
        ora,
        occupiedSeats: generateRandomOccupiedSeats(),
      });
    }

    const mergedSeats = [...new Set([...availability.occupiedSeats, ...locuri])];
    availability.occupiedSeats = mergedSeats;
    await availability.save();

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: "Eroare la salvarea rezervării." });
  }
});

app.get("/api/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("userId", "nume email rol")
      .populate("showId", "titlu locatie")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Eroare la preluarea rezervărilor" });
  }
});

app.get("/api/bookings/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "userId invalid" });
    }

    const bookings = await Booking.find({ userId }).sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Eroare la preluarea rezervărilor utilizatorului" });
  }
});

app.patch("/api/bookings/:bookingId/cancel", async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: "bookingId invalid" });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "userId invalid" });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Rezervarea nu a fost găsită." });
    }

    if (booking.userId.toString() !== userId) {
      return res.status(403).json({
        message: "Nu ai permisiunea să anulezi această rezervare.",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({
        message: "Rezervarea este deja anulată.",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    const availability = await ShowAvailability.findOne({
      showId: booking.showId,
      data: booking.data,
      ora: booking.ora,
    });

    if (availability) {
      availability.occupiedSeats = availability.occupiedSeats.filter(
        (seat) => !booking.locuri.includes(seat)
      );

      await availability.save();
    }

    res.json({
      message: "Rezervarea a fost anulată cu succes.",
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: "Eroare la anularea rezervării." });
  }
});

app.get("/api/bookings/:bookingId", async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { userId } = req.query;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: "bookingId invalid" });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "userId invalid" });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Rezervarea nu a fost găsită." });
    }

    if (booking.userId.toString() !== userId) {
      return res.status(403).json({
        message: "Nu ai permisiunea să accesezi această rezervare.",
      });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: "Eroare la preluarea rezervării." });
  }
});

app.patch("/api/bookings/:bookingId/status", async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { userId, status } = req.body;

    const allowedStatuses = ["confirmed", "cancelled"];

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: "bookingId invalid" });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "userId invalid" });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Status invalid." });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Rezervarea nu a fost găsită." });
    }

    if (booking.userId.toString() !== userId) {
      return res.status(403).json({
        message: "Nu ai permisiunea să modifici această rezervare.",
      });
    }

    booking.status = status;
    await booking.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: "Eroare la actualizarea rezervării." });
  }
});

app.patch("/api/admin/bookings/:bookingId/status", async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["pending", "confirmed", "cancelled"];

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: "bookingId invalid" });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Status invalid." });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Rezervarea nu a fost găsită." });
    }

    booking.status = status;
    await booking.save();

    const updatedBooking = await Booking.findById(bookingId)
      .populate("userId", "nume email rol")
      .populate("showId", "titlu locatie");

    res.json(updatedBooking);
  } catch (error) {
    res.status(500).json({ message: "Eroare la actualizarea statusului rezervării." });
  }
});

app.post("/api/payments/create-payment-intent", async (req, res) => {
  try {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe is not configured." });
    }

    const { bookingId, userId, saveCardForFuture } = req.body;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: "bookingId invalid" });
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "userId invalid" });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Rezervarea nu a fost găsită." });
    }

    if (booking.userId.toString() !== userId) {
      return res.status(403).json({
        message: "Nu ai permisiunea să plătești această rezervare.",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Doar rezervările cu status pending pot fi plătite.",
      });
    }

    const amount = Math.round(Number(booking.total) * 100);
    const customerId = await getOrCreateStripeCustomer(userId);

    const paymentIntentData = {
      amount,
      currency: "ron",
      customer: customerId,
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: "never",
      },
      metadata: {
        bookingId: booking._id.toString(),
        codRezervare: booking.codRezervare || "",
        userId: booking.userId.toString(),
      },
    };

    if (saveCardForFuture) {
      paymentIntentData.setup_future_usage = "off_session";
    }

    const paymentIntent = await stripe.paymentIntents.create(paymentIntentData);

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    res.status(500).json({
      message: "Eroare la crearea intenției de plată.",
    });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { nume, email, parola } = req.body;

    if (!nume || !email || !parola) {
      return res.status(400).json({ message: "Toate câmpurile sunt obligatorii." });
    }

    const nameRegex = /^[A-Za-zĂÂÎȘȘȚăâîșșț\- ]+$/;

    if (!nameRegex.test(nume)) {
      return res.status(400).json({
        message: "Numele și prenumele pot conține doar litere, spații și cratimă.",
      });
    }
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (!passwordRegex.test(parola)) {
      return res.status(400).json({
        message:
          "Parola trebuie să aibă cel puțin 8 caractere, o literă mare și un număr.",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(409).json({ message: "Există deja un cont cu acest email." });
    }

    const hashedPassword = await bcrypt.hash(parola, 10);

    const user = await User.create({
      nume,
      email: email.toLowerCase(),
      parola: hashedPassword,
      rol: "user",
    });

    res.status(201).json({
      message: "Cont creat cu succes.",
      user: {
        _id: user._id,
        nume: user.nume,
        email: user.email,
        rol: user.rol,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Eroare la înregistrare." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, parola } = req.body;

    if (!email || !parola) {
      return res.status(400).json({ message: "Emailul și parola sunt obligatorii." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ message: "Date de autentificare incorecte." });
    }

    const isMatch = await bcrypt.compare(parola, user.parola);

    if (!isMatch) {
      return res.status(401).json({ message: "Date de autentificare incorecte." });
    }

    res.json({
      message: "Autentificare reușită.",
      user: {
        _id: user._id,
        nume: user.nume,
        email: user.email,
        rol: user.rol,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Eroare la autentificare." });
  }
});

app.get("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID utilizator invalid." });
    }

    const user = await User.findById(id).select("-parola");

    if (!user) {
      return res.status(404).json({ message: "Utilizatorul nu a fost găsit." });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Eroare la preluarea utilizatorului." });
  }
});

app.get("/api/admin/users", async (req, res) => {
  try {
    const users = await User.find()
      .select("-parola")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Eroare la preluarea utilizatorilor." });
  }
});

app.patch("/api/admin/users/:userId/role", async (req, res) => {
  try {
    const { userId } = req.params;
    const { rol, actingUserId } = req.body;

    const allowedRoles = ["user", "admin"];

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "userId invalid" });
    }

    if (!mongoose.Types.ObjectId.isValid(actingUserId)) {
      return res.status(400).json({ message: "actingUserId invalid" });
    }

    if (!allowedRoles.includes(rol)) {
      return res.status(400).json({ message: "Rol invalid." });
    }

    const actingUser = await User.findById(actingUserId);

    if (!actingUser) {
      return res.status(404).json({ message: "Utilizatorul care face modificarea nu a fost găsit." });
    }

    if (actingUser.rol !== "admin") {
      return res.status(403).json({ message: "Doar un administrator poate modifica roluri." });
    }

    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return res.status(404).json({ message: "Utilizatorul nu a fost găsit." });
    }

    if (actingUserId === userId && rol === "user") {
      return res.status(400).json({
        message: "Nu îți poți elimina singur rolul de administrator.",
      });
    }

    if (targetUser.rol === "admin" && rol === "user") {
      const adminCount = await User.countDocuments({ rol: "admin" });

      if (adminCount <= 1) {
        return res.status(400).json({
          message: "Nu poți elimina ultimul administrator din aplicație.",
        });
      }
    }

    targetUser.rol = rol;
    await targetUser.save();

    const updatedUser = await User.findById(userId).select("-parola");

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: "Eroare la actualizarea rolului." });
  }
});

app.get("/api/shows/:showId/availability", async (req, res) => {
  try {
    const { showId } = req.params;
    const { data, ora } = req.query;

    if (!mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(400).json({ message: "showId invalid" });
    }

    if (!data || !ora) {
      return res.status(400).json({
        message: "Data și ora sunt obligatorii.",
      });
    }

    const show = await Show.findById(showId);

    if (!show) {
      return res.status(404).json({ message: "Spectacolul nu a fost găsit." });
    }

    const dateDisponibile = show.dateDisponibile || [];
    const oreDisponibile = show.oreDisponibile || [];

    const hasDate = dateDisponibile.some((item) => item.trim() === data.trim());
    const hasHour = oreDisponibile.some((item) => item.trim() === ora.trim());

    if (!hasDate || !hasHour) {
      return res.status(400).json({
        message: "Combinația dată/oră nu este validă pentru acest spectacol.",
      });
    }

    let availability = await ShowAvailability.findOne({
      showId,
      data,
      ora,
    });

    if (!availability) {
      availability = await ShowAvailability.create({
        showId,
        data,
        ora,
        occupiedSeats: generateRandomOccupiedSeats(),
      });
    }

    res.json(availability);
  } catch (error) {
    console.error("Availability error:", error);
    res.status(500).json({
      message: "Eroare la încărcarea disponibilității locurilor.",
    });
  }
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Serverul rulează pe portul ${PORT}`);
  });
});