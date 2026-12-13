// ===== EDIT YOUR CONTENT HERE =====
const SITE = {
  name: "Sylvia Wang",
  year: "2026",
  email: "your-email@example.com",
  linkedin: "https://www.linkedin.com/in/YOUR-HANDLE",
  github: "https://github.com/YOUR-USERNAME",
  tagline: "Electrical engineering student at Cal Poly Pomona. I design, build and iterate on electrical and mechanical projects."
};

// label = full name, short = name used on small phone screens.
// value = skill level from 0 to 5. angle = position on the diagram (degrees clockwise from top).
// Electrical skills sit on the right half, mechanical on the left half.
const SKILLS = [
  { id: "circuits",   label: "Circuit Design",      short: "Circuits",   group: "electrical", angle: 30,  value: 4 },
  { id: "embedded",   label: "Embedded Systems",    short: "Embedded",   group: "electrical", angle: 90,  value: 3 },
  { id: "pcb",        label: "PCB Design",          short: "PCB",        group: "electrical", angle: 150, value: 3 },
  { id: "structures", label: "Structural Analysis", short: "Structures", group: "mechanical", angle: 210, value: 3 },
  { id: "mechanisms", label: "Mechanisms",          short: "Mechanisms", group: "mechanical", angle: 270, value: 4 },
  { id: "cad",        label: "CAD",                 short: "CAD",        group: "mechanical", angle: 330, value: 5 }
];

// skills = list of SKILLS ids this project showcases (this powers the diagram links).
// Row colour comes from those skills: only mechanical skills = orange, only electrical = green, a mix = split bar.
// (optional) type: "mechanical" | "electrical" | "both" overrides it.   (optional) date: "2026-11" sorts within a year.
// images = files in images/projects/ (missing images are hidden automatically).
const PROJECTS = [
  { slug: "dashboard", title: "Dashboard Project", category: "ELECTRICAL", year: "2026",
    description: "Electrical project. Add a one-line description of your dashboard here.",
    tags: ["Embedded", "Electronics"], skills: ["embedded", "circuits"],
    images: ["dashboard-1.jpg", "dashboard-2.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "daq-board", title: "DAQ Board Project", category: "ELECTRICAL", year: "2026",
    description: "Electrical project. Add a one-line description of your data acquisition board here.",
    tags: ["PCB", "Data Acquisition"], skills: ["pcb", "embedded", "circuits"],
    images: ["daq-board-1.jpg", "daq-board-2.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "pcb-24v", title: "24V PCB", category: "ELECTRICAL", year: "2026",
    description: "Electrical project. Add a one-line description of your 24V board here.",
    tags: ["PCB", "Power"], skills: ["pcb", "circuits"],
    images: ["pcb-24v-1.jpg", "pcb-24v-2.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "industrial-robot-design", title: "Industrial Robot Design", category: "MECHANICAL", year: "2022",
    description: "A robotic arm designed from concept sketches through a full CAD model.",
    tags: ["CAD", "Mechanisms"], skills: ["cad", "mechanisms"],
    images: ["industrial-robot-design-1.jpg", "industrial-robot-design-2.jpg"],
    body: "Write about the goal, your process, and what you learned." },
  { slug: "invention-challenge", title: "Invention Challenge", category: "DESIGN", year: "2022",
    description: "A team invention challenge taking a problem statement to a working prototype.",
    tags: ["Prototyping", "Teamwork"], skills: ["mechanisms"],
    images: ["invention-challenge-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "countertop-appliance", title: "Countertop Appliance Project", category: "PRODUCT DESIGN", year: "2023",
    description: "A countertop appliance designed around user needs, form and manufacturability.",
    tags: ["CAD", "Product Design"], skills: ["cad"],
    images: ["countertop-appliance-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "keychain-design", title: "Keychain Design Project", category: "CAD", year: "2023",
    description: "A small CAD project focused on form, tolerances and fabrication.",
    tags: ["CAD", "Fabrication"], skills: ["cad"],
    images: ["keychain-design-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "bridge-design", title: "Bridge Design Project", category: "STRUCTURAL", year: "2023",
    description: "A bridge designed and analyzed for load and material efficiency.",
    tags: ["Statics", "Analysis"], skills: ["structures"],
    images: ["bridge-design-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "jpl-invention-challenge", title: "JPL Invention Challenge", category: "DESIGN", year: "2024",
    description: "An invention challenge themed around JPL-style engineering problems.",
    tags: ["Prototyping", "Research"], skills: ["mechanisms", "circuits"],
    images: ["jpl-invention-challenge-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "timepiece", title: "Timepiece Project", category: "MECHANICAL", year: "2024",
    description: "A timepiece built around a custom mechanism and enclosure.",
    tags: ["CAD", "Mechanisms"], skills: ["cad", "mechanisms"],
    images: ["timepiece-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "marble-run", title: "Marble Run Project", category: "MECHANICAL", year: "2024",
    description: "A marble run exploring energy, motion and iteration.",
    tags: ["Prototyping", "Physics"], skills: ["mechanisms"],
    images: ["marble-run-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "mechanical-device", title: "Mechanical Device Project", category: "MECHANICAL", year: "2025",
    description: "A mechanical device designed, modeled and assembled from scratch.",
    tags: ["CAD", "Assembly"], skills: ["cad", "mechanisms"],
    images: ["mechanical-device-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "frame-and-suspension", title: "Frame and Suspension Design", category: "MECHANICAL", year: "2025",
    description: "A bike frame and suspension design with kinematic analysis.",
    tags: ["CAD", "Kinematics"], skills: ["cad", "structures", "mechanisms"],
    images: ["frame-and-suspension-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "handheld-medical-device", title: "Handheld Medical Device", category: "PRODUCT DESIGN", year: "2025",
    description: "A handheld medical device designed with ergonomics and usability in mind.",
    tags: ["Ergonomics", "CAD"], skills: ["cad", "circuits"],
    images: ["handheld-medical-device-1.jpg"], body: "Write about the goal, your process, and what you learned." },
  { slug: "capstone", title: "Capstone Project", category: "CAPSTONE", year: "2026",
    description: "The culminating capstone project of my coursework.",
    tags: ["Engineering", "Design"], skills: ["cad", "circuits", "embedded"],
    images: ["capstone-1.jpg"], body: "Write about the goal, your process, and what you learned." }
];
