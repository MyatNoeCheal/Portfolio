import type { SkillGroup } from "./types";

// Shown as floating tiles above the projector and in the Skills panel. Taken from the CV.
export const skills: SkillGroup[] = [
  { group: "Programming", items: ["Python", "PHP", "JavaScript", "TypeScript", "Dart", "SQL", "HTML", "CSS"].map((name) => ({ name })) },
  { group: "Backend & APIs", items: ["FastAPI", "Flask", "PHP/PDO", "REST APIs", "JWT", "OAuth", "RBAC", "API Integration"].map((name) => ({ name })) },
  { group: "Frontend", items: ["React", "Flutter"].map((name) => ({ name })) },
  { group: "Databases", items: ["MySQL", "MariaDB", "PostgreSQL", "MongoDB"].map((name) => ({ name })) },
  { group: "Software Engineering", items: ["OOP", "SOLID", "Clean Architecture", "CRUD", "Authentication", "Authorization", "Git/GitHub", "Debugging", "Testing"].map((name) => ({ name })) },
  { group: "Tools", items: ["VS Code", "Postman", "XAMPP", "MongoDB Atlas"].map((name) => ({ name })) },
  { group: "AI & Security", items: ["Machine Learning", "Anomaly Detection", "SHAP", "Cybersecurity Log Analysis", "SIEM Concepts"].map((name) => ({ name })) },
  {
    group: "Soft Skills",
    items: ["Problem Solving", "Analytical Thinking", "Communication", "Teamwork & Collaboration", "Time Management", "Adaptability", "Continuous Learning", "Attention to Detail"].map((name) => ({ name })),
  },
];
