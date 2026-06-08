import scrisoareImg from "../images/scrisoare.jpg";
import hamletImg from "../images/hamlet.jpg";
import takeIankeCadarImg from "../images/takeIankeCadar.jpg";
import steauaFaraNumeImg from "../images/steauaFaraNume.jpg";
import daleCarnavaluluiImg from "../images/daleCarnavalului.jpg";
import revizorulImg from "../images/revizorul.jpg";

const spectacole = [
  {
    id: 1,
    titlu: "O scrisoare pierdută",
    data: "20 mai 2026",
    locatie: "Teatrul Național București",
    gen: "Comedie",
    durata: "2h 10min",
    descriere:
      "O comedie clasică despre politică, influență și jocuri de culise, în care aparențele și interesele personale creează o succesiune de situații pline de umor.",
    imagine: scrisoareImg,
    dateDisponibile: ["20 mai 2026", "22 mai 2026", "25 mai 2026"],
    oreDisponibile: ["18:00", "19:30", "20:00"],
  },
  {
    id: 2,
    titlu: "Hamlet",
    data: "24 mai 2026",
    locatie: "Teatrul Odeon",
    gen: "Dramă",
    durata: "2h 30min",
    descriere:
      "O reinterpretare modernă a uneia dintre cele mai cunoscute tragedii shakespeariene, concentrată pe conflict interior, răzbunare și decădere morală.",
    imagine: hamletImg,
    dateDisponibile: ["24 mai 2026", "27 mai 2026", "30 mai 2026"],
    oreDisponibile: ["18:30", "19:00"],
  },
  {
    id: 3,
    titlu: "Take, Ianke și Cadâr",
    data: "28 mai 2026",
    locatie: "Teatrul Bulandra",
    gen: "Comedie",
    durata: "1h 50min",
    descriere:
      "O poveste plină de umor și emoție despre prietenie, diferențe culturale și relațiile dintre oameni, spusă prin personaje memorabile.",
    imagine: takeIankeCadarImg,
    dateDisponibile: ["28 mai 2026", "31 mai 2026"],
    oreDisponibile: ["17:30", "20:00"],
  },
  {
    id: 4,
    titlu: "Steaua fără nume",
    data: "2 iunie 2026",
    locatie: "Teatrul Mic",
    gen: "Dramă romantică",
    durata: "2h",
    descriere:
      "O întâlnire neașteptată schimbă destinele a două personaje din lumi diferite, într-o poveste sensibilă despre speranță și alegeri personale.",
    imagine: steauaFaraNumeImg,
    dateDisponibile: ["2 iunie 2026", "5 iunie 2026"],
    oreDisponibile: ["18:00", "20:30"],
  },
  {
    id: 5,
    titlu: "D-ale carnavalului",
    data: "6 iunie 2026",
    locatie: "Teatrul de Comedie",
    gen: "Comedie",
    durata: "1h 45min",
    descriere:
      "O satiră energică despre încurcături, aparențe și personaje memorabile, într-un univers teatral dominat de ironie și ritm alert.",
    imagine: daleCarnavaluluiImg,
    dateDisponibile: ["6 iunie 2026", "8 iunie 2026", "10 iunie 2026"],
    oreDisponibile: ["19:00"],
  },
  {
    id: 6,
    titlu: "Revizorul",
    data: "10 iunie 2026",
    locatie: "Teatrul Național Cluj",
    gen: "Satiră",
    durata: "2h 15min",
    descriere:
      "O comedie acidă despre corupție, frică și aparențe sociale, construită în jurul unei serii de confuzii și reacții exagerate.",
    imagine: revizorulImg,
    dateDisponibile: ["10 iunie 2026", "12 iunie 2026"],
    oreDisponibile: ["18:00", "19:30"],
  },
];

export default spectacole;