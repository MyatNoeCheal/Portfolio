import type { PortfolioEvent } from "./types";

export const events: PortfolioEvent[] = [
  {
    id: "hnc-graduation",
    name: "HNC Certificate Graduation",
    organizer: "Info Myanmar College",
    category: "Ceremonies & Awards",
    role: "Recipient",
    description: "Received your HNC certificate at the graduation ceremony.",
    skills: [],
    photos: [
      "/assets/events/photo_6071369322023556342_y.jpg",
    ],
  },
  {
    id: "pre-foundation-second-prize",
    name: "Pre-Foundation Awards",
    organizer: "Info Myanmar College",
    category: "Ceremonies & Awards",
    role: "Winner",
    roleDetail: "Won second prize.",
    description: "Received second prize in the Pre-Foundation programme.",
    skills: [],
    photos: ["/assets/events/photo_6071369322023556348_y.jpg"],
  },
  {
    id: "info-myanmar-ai-day",
    name: "Info Myanmar AI Day",
    organizer: "Info Myanmar College",
    date: "2025-06-24",
    category: "Community Activities",
    role: "Participant",
    roleDetail: "Team leader; received an appreciation certificate.",
    description: "Led a team at the AI Day booth.",
    skills: [],
    photos: ["/assets/events/photo_6071369322023556345_y.jpg"],
    evidence: {
      label: "Appreciation certificate",
      url: "/assets/events/photo_6073431065239426402_y.jpg",
    },
  },
  {
    id: "wro-myanmar-2026",
    name: "World Robot Olympiad Myanmar National Championship 2026",
    organizer: "WRO Myanmar",
    category: "Competitions",
    role: "Volunteer",
    roleDetail: "Recognized as a Competition Area Volunteer for the Myanmar National Round.",
    description: "Helped manage competition fields, coordinate teams, and support event operations.",
    skills: [],
    photos: [
      "/assets/events/photo_6071369322023556359_y.jpg",
      "/assets/events/photo_6071369322023556361_y.jpg",
      "/assets/events/photo_6071369322023556364_y.jpg",
      "/assets/events/photo_6071369322023556365_y.jpg",
    ],
  },
];
