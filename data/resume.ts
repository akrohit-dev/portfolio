export const siteConfig = {
  name: "AK Rohit",
  title: "AK Rohit | Mechanical Engineering Student, TKM College of Engineering",
  description:
    "AK Rohit is a mechanical engineering student at TKM College of Engineering, Kerala, working on component design, FEA, CFD and thermal analysis.",
  email: "rohitak202395@gmail.com",
  phone: "+91-9188335983",
  location: "Trivandrum, Kerala",
  linkedin: { username: "ak-rohit", url: "https://linkedin.com/in/ak-rohit" },
  github: { username: "akrohit-dev", url: "https://github.com/akrohit-dev" },
};

export const education = [
  {
    degree: "Bachelor of Technology in Mechanical Engineering",
    institution: "TKM College of Engineering",
    location: "Kollam, Kerala",
    period: "2024 – Present",
    score: "9.22 / 10",
    scoreLabel: "CGPA",
  },
  {
    degree: "Higher Secondary Education (Class XII)",
    institution: "MGM Model School",
    location: "Kerala",
    period: "2022 – 2024",
    score: "91.4%",
  },
  {
    degree: "Secondary Education (Class X)",
    institution: "MGM Model School",
    location: "Kerala",
    period: "2021 – 2022",
    score: "92.8%",
  },
];

export const projects = [
  {
    id: "nanofluid",
    title: "Al₂O₃ nanofluid thermal analysis",
    description:
      "Synthesised aluminium oxide (Al₂O₃) nanofluid and characterised its thermal properties, with potential application as an advanced IC engine coolant.",
    role: "Active team member in synthesising the nanofluid and checking its thermal conductivity.",
    tags: ["Nanofluid Synthesis", "Thermal Analysis", "Heat Transfer", "Materials Science"],
    // Names from `skills` below that link here
    skills: ["Nanofluid Synthesis", "Heat Transfer"],
    change: "+7.94%",
    measure: "thermal conductivity over the base fluid",
    bars: [
      { label: "Base fluid", value: 100, display: "100" },
      { label: "With Al₂O₃", value: 107.94, display: "107.94" },
    ],
    unit: "Relative, base fluid = 100",
  },
  {
    id: "wire-rope",
    title: "Heat treatment of mild steel crane wire ropes",
    description:
      "Investigated how various heat treatment processes affect the mechanical properties of mild steel crane wire ropes.",
    role: "Tested ultimate tensile strength on a universal testing machine (UTM) and hardness on a Brinell hardness testing machine.",
    tags: ["Heat Treatment", "Metallography", "Tensile Testing", "Brinell Hardness", "Materials Engineering"],
    skills: ["Metallography", "Tensile Testing", "Hardness Testing"],
    change: "+18.9%",
    measure: "ultimate tensile strength after heat treatment",
    bars: [
      { label: "Before", value: 444.15, display: "444.15" },
      { label: "After", value: 528.29, display: "528.29" },
    ],
    unit: "Ultimate tensile strength, MPa",
  },
];

export const skills = {
  "Design & analysis": ["AutoCAD", "SolidWorks", "ANSYS", "Thermodynamics", "Fluid Mechanics", "Heat Transfer"],
  "Practical & testing": [
    "Welding",
    "Casting",
    "Metallography",
    "Tensile Testing",
    "Hardness Testing",
    "Nanofluid Synthesis",
  ],
  "Programming & tools": ["Python", "LaTeX", "MS Office Suite"],
};
