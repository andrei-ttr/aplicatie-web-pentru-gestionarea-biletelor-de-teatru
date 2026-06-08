import dotenv from "dotenv";
import { connectDB } from "./db.js";
import Show from "./models/Show.js";

dotenv.config();

const shows = [
  {
    titlu: "O scrisoare pierdută",
    descriere:
      "O comedie clasică despre politică, influență și jocuri de culise, în care aparențele și interesele personale creează o succesiune de situații pline de umor.",
    gen: "Comedie",
    durata: "2h 10min",
    locatie: "Teatrul Național București",
    imagine: "/images/scrisoare.jpg",
    dateDisponibile: ["20 mai 2026", "22 mai 2026", "25 mai 2026"],
    oreDisponibile: ["18:00", "19:30", "20:00"],
  },
  {
    titlu: "Hamlet",
    descriere:
      "O reinterpretare modernă a uneia dintre cele mai cunoscute tragedii shakespeariene, concentrată pe conflict interior, răzbunare și decădere morală.",
    gen: "Dramă",
    durata: "2h 30min",
    locatie: "Teatrul Odeon",
    imagine: "/images/hamlet.jpg",
    dateDisponibile: ["24 mai 2026", "27 mai 2026", "30 mai 2026"],
    oreDisponibile: ["18:30", "19:00"],
  },
  {
    titlu: "Take, Ianke și Cadâr",
    descriere:
      "O poveste plină de umor și emoție despre prietenie, diferențe culturale și relațiile dintre oameni, spusă prin personaje memorabile.",
    gen: "Comedie",
    durata: "1h 50min",
    locatie: "Teatrul Bulandra",
    imagine: "/images/takeIankeCadar.jpg",
    dateDisponibile: ["28 mai 2026", "31 mai 2026"],
    oreDisponibile: ["17:30", "20:00"],
  },
  {
    titlu: "Steaua fără nume",
    descriere:
      "O întâlnire neașteptată schimbă destinele a două personaje din lumi diferite, într-o poveste sensibilă despre speranță și alegeri personale.",
    gen: "Dramă romantică",
    durata: "2h",
    locatie: "Teatrul Mic",
    imagine: "/images/steauaFaraNume.jpg",
    dateDisponibile: ["2 iunie 2026", "5 iunie 2026"],
    oreDisponibile: ["18:00", "20:30"],
  },
  {
    titlu: "D-ale carnavalului",
    descriere:
      "O satiră energică despre încurcături, aparențe și personaje memorabile, într-un univers teatral dominat de ironie și ritm alert.",
    gen: "Comedie",
    durata: "1h 45min",
    locatie: "Teatrul de Comedie",
    imagine: "/images/daleCarnavalului.jpg",
    dateDisponibile: ["6 iunie 2026", "8 iunie 2026", "10 iunie 2026"],
    oreDisponibile: ["19:00"],
  },
  {
    titlu: "Revizorul",
    descriere:
      "O comedie acidă despre corupție, frică și aparențe sociale, construită în jurul unei serii de confuzii și reacții exagerate.",
    gen: "Satiră",
    durata: "2h 15min",
    locatie: "Teatrul Național Cluj",
    imagine: "/images/revizorul.jpg",
    dateDisponibile: ["10 iunie 2026", "12 iunie 2026"],
    oreDisponibile: ["18:00", "19:30"],
  },
];

async function seedShows() {
  try {
    await connectDB();

    await Show.deleteMany({});
    console.log("Spectacole vechi șterse");

    await Show.insertMany(shows);
    console.log("Spectacole adăugate cu succes");

    process.exit(0);
  } catch (error) {
    console.error("Eroare la seed:", error.message);
    process.exit(1);
  }
}

seedShows();