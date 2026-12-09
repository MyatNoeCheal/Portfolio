import type { Project } from "./types";

// Projects shown on the monitor wall. Set `visible: false` to hide a project until it's ready.
// Screenshots go in /public/assets/projects/ — reference them as "/assets/projects/<file>".
// Anything marked TODO is a gap I didn't have real details for; fill it in or delete it.

export const projects: Project[] = [
  {
    id: "smart-siem",
    icon: "shield",
    title: "Smart SIEM",
    tagline: "AI-powered cybersecurity monitoring and threat detection for e-commerce",
    status: "In Development",
    categories: ["Cybersecurity", "AI / ML", "Backend / API"],
    visible: true,
    accent: "#c08a64",
    // thumbnail: "/assets/projects/smart-siem.png",
    description:
      "My HND Computing Research Project: a Security Information and Event Management system that collects events from a live e-commerce store, scores them with rule-based and AI detectors, and presents them in a SOC console with case management and an AI analyst assistant.",
    problem:
      "Small e-commerce sites rarely have security monitoring. Fraud, credential attacks and insider anomalies go unnoticed because traditional SIEMs are expensive and rule-only. My survey of students and IT lecturers pointed to fraud detection as the top AI priority, with autoencoders as the preferred technique.",
    features: [
      "Rule-based anomaly detection with sliding-window failed-login detection and dynamic fraud thresholds",
      "Autoencoder models for card fraud, insider email behaviour (LSTM) and network intrusion",
      "SHAP explanations for model decisions",
      "MITRE ATT&CK mapping and threat-intel enrichment",
      "UEBA entity risk scoring with early warning for escalating entities",
      "Case management with append-only timelines, alert linking and analyst assignment",
      "HMAC-signed webhooks with delivery log",
      "JARVIS — a local-LLM SOC assistant with tool use and human-in-the-loop confirmation",
      "9-tab SOC dashboard with live charts",
    ],
    tech: ["Python", "FastAPI", "MongoDB Atlas", "PyTorch", "scikit-learn", "SHAP", "Ollama", "Chart.js", "React", "Render"],
    contribution: [
      "Sole developer and researcher — research design, survey, backend, models and dashboard",
      "Integrated the SIEM with LectroHub through PHP event hooks",
    ],
    challenges: [
      {
        challenge: "Building a graph autoencoder without depending on torch_geometric",
        solution: "Implemented a bipartite IP↔user entity graph and the GNN autoencoder in plain PyTorch.",
      },
      {
        challenge: "Explaining sequence-model decisions",
        solution:
          "Applied SHAP to the fraud and LSTM models and reported where the fast explanation method was not statistically reliable, rather than hiding it.",
      },
    ],
    github: "https://github.com/MyatNoeCheal/crp-siem-backend",
    // demo: "", // TODO: add a public dashboard link if you want one shown
  },
  {
    id: "lectrohub",
    icon: "cart",
    title: "LectroHub",
    tagline: "E-commerce web application for electronics",
    status: "In Development", // TODO: change to "Completed" when you consider it done
    categories: ["Web App"],
    visible: true,
    accent: "#d4a37f",
    description:
      "A PHP and MySQL electronics storefront with accounts, product management, checkout and email notifications. It also serves as the real-world system that Smart SIEM monitors.",
    problem: "TODO: describe the problem LectroHub solves for shoppers or store owners.",
    features: [
      "Login and sign-up with Google OAuth",
      "Admin product create/edit with image upload",
      "Checkout with an order tracking card on the success page",
      "Transactional emails to users",
      "Security event hooks that stream auth activity to Smart SIEM",
    ],
    tech: ["PHP", "MySQL", "HTML & CSS", "JavaScript"],
    contribution: [
      "Designed the lectrohub_db schema with ERD documentation, foreign-key migrations and seed data",
      "Built the authentication flow and dark UI theme",
      "Consolidated styling into a single stylesheet",
    ],
    challenges: [
      {
        challenge: "Image uploads failing on product create/edit",
        solution: "Debugged and fixed the upload handling in both admin forms.",
      },
      {
        challenge: "Credentials stored in plain text in config files",
        solution: "TODO: describe the fix you chose (e.g. moving secrets to environment variables).",
      },
    ],
    // github: "", // TODO: add once the repo is public
    demo: "https://lectrohub.site.je",
  },
  {
    id: "restaurant-ims",
    icon: "utensils",
    title: "Restaurant Inventory & Sales Management System",
    tagline: "TODO: one-line summary",
    status: "Status TBC", // TODO
    categories: ["Desktop App"], // TODO: confirm
    visible: true,
    accent: "#b07b5c",
    description: "TODO: what the system does.",
    problem: "TODO: the problem it solves.",
    features: [], // TODO
    tech: [], // TODO
    contribution: [], // TODO
    challenges: [], // TODO
    github: "https://github.com/MyatNoeCheal/bar-inventory",
  },
  {
    id: "employee-api",
    icon: "api",
    title: "Enterprise Employee Management API",
    tagline: "TODO: one-line summary",
    status: "In Development",
    categories: ["Backend / API"],
    visible: false, // flip to true when ready
    accent: "#9c6b52",
    description: "TODO",
    problem: "TODO",
    features: [],
    tech: [],
    contribution: [],
    challenges: [],
  },
];
