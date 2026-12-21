import { Lobby } from "./Site";
/* Lobby di esempio (nomi inventati) */
export const MY_LOBBY: Lobby = { id: "me", name: "NightShift", access: "aperta", platform: "pc", needed: 1, style: "Competitive", lang: "English", mic: true, ranks: ["oro", "platino", "smeraldo"], secondsLeft: 600, code: "K7Q2XP" };
export const LOBBIES: Lobby[] = [
  { id: "a", name: "Breach & Coffee", access: "aperta", platform: "crossplay", needed: 2, style: "Relaxed", lang: "English", mic: false, ranks: ["argento", "oro"], secondsLeft: 512, code: "BR3CH5" },
  { id: "b", name: "SoftWall", access: "invito", platform: "ps5", needed: 1, style: "Competitive", lang: "Spanish", mic: true, ranks: ["platino", "smeraldo"], secondsLeft: 431, code: "S0FTW1" },
  { id: "c", name: "Late Rotate", access: "aperta", platform: "pc", needed: 1, style: "Competitive", lang: "English", mic: true, ranks: ["smeraldo", "diamante"], secondsLeft: 377, code: "R6X5QM" },
  { id: "d", name: "Droneboys", access: "aperta", platform: "xbox", needed: 3, style: "Relaxed", lang: "German", mic: false, ranks: ["rame", "bronzo", "argento", "oro", "platino", "smeraldo", "diamante", "campione"], secondsLeft: 290, code: "DR0N3S" },
  { id: "e", name: "Vertical Play", access: "aperta", platform: "console", needed: 1, style: "Competitive", lang: "French", mic: true, ranks: ["oro", "platino"], secondsLeft: 244, code: "V3RT1C" },
  { id: "f", name: "Hardbreach EU", access: "invito", platform: "pc", needed: 2, style: "Competitive", lang: "Polish", mic: true, ranks: ["diamante", "campione"], secondsLeft: 198, code: "HRDB4X" },
  { id: "g", name: "Clutch or Kick", access: "aperta", platform: "crossplay", needed: 1, style: "Relaxed", lang: "Italian", mic: false, ranks: ["bronzo", "argento", "oro"], secondsLeft: 151, code: "CL7TCH" },
  { id: "h", name: "Spawnpeek", access: "aperta", platform: "pc", needed: 2, style: "Competitive", lang: "Portuguese", mic: true, ranks: ["platino", "smeraldo", "diamante"], secondsLeft: 96, code: "SP4WNP" },
];
