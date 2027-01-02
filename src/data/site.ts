/** Identity and career facts checked against the supplied CV. Project content lives in projects.ts. */

export const identity = {
  firstName: "Radhika",
  lastName: "Daithankar",
  fullName: "Radhika Daithankar",
  discipline: "AI engineer",
  location: "Pune, India",
};

/** Radhika's GitHub profile photo, 360 px square. */
export const portrait = { src: "/images/radhika-daithankar.webp", size: 360 };

export const contact = {
  email: "radhikadaithankar@gmail.com",
  linkedin: "https://www.linkedin.com/in/radhika-daithankar-5411161b3",
  github: "https://github.com/radhikadaithankar",
};

// Lead with the builder and a product already in use. Contact offers a route
// for hiring teams and a separate route for schools and Evaradh clients.
export const positioning = {
  statement: "AI engineer building software that people actually use.",
  supporting:
    "From a school app teachers and parents use every day to a simulated robot arm that draws on its own, I build things end to end: the model, the interface and the workflow around it. Now I do it through Evaradh, starting with problems I can see up close.",
  intro: { lead: "I turn everyday problems into", accent: "working software." },
  tagline: "Ideas, made useful.",
  description:
    "Radhika Daithankar is an AI engineer in Pune and the founder of Evaradh, a technology product company. Explore projects in apps, machine learning and robotics.",
};

export const education = [
  {
    degree: "MSc Artificial Intelligence",
    school: "Queen Mary University of London",
    place: "London, UK",
    period: "Sept 2022 – Sept 2023",
  },
  {
    degree: "B.Tech Computer Science",
    school: "MGM’s Jawaharlal Nehru Engineering College",
    place: "Aurangabad, India",
    period: "Aug 2017 – Aug 2021",
  },
];

/** Skills already evidenced in the roles and projects on this site. Add a tool only with a role or project behind it. */
export const toolkit = [
  {
    group: "Machine learning",
    items: [
      "PyTorch",
      "CNNs (ResNet, VGG)",
      "GANs",
      "Random Forest",
      "Gaussian mixtures",
      "Demand forecasting",
    ],
  },
  {
    group: "Data & analysis",
    items: [
      "Python",
      "SQL",
      "NumPy",
      "Pandas",
      "Excel",
      "Tableau",
      "Matplotlib",
    ],
  },
  {
    group: "Building",
    items: [
      "Flutter",
      "TypeScript",
      "Node.js & Express",
      "React",
      "PostgreSQL & Prisma",
      "Firebase",
      "Gemini API",
    ],
  },
  {
    group: "Robotics & hardware",
    items: ["ROS", "Arduino"],
  },
];

export type Role = {
  id?: string;
  title: string;
  company: string;
  location?: string;
  period: string;
  current?: boolean;
  contribution: string;
  highlights: string[];
  tags: string[];
  impact?: string;
};

// On 23 December 2026 Radhika confirmed that both data science internships
// were remote. They overlap her London job, which was in person.
export const roles: Role[] = [
  {
    title: "Managing Director",
    company: "Chintamani International School",
    location: "Parbhani, India",
    period: "Nov 2025 – Present",
    current: true,
    contribution:
      "Leading the school’s technology initiatives and turning day-to-day operational needs into working products.",
    highlights: [
      "Delivered the school’s public website and its management app, with workflows for staff, teachers and parents covering attendance, student records, notifications and appointment booking.",
      "Identified operational problems and drove digital solutions into everyday use across the school.",
    ],
    tags: ["Leadership", "Product"],
  },
  {
    title: "Data Science Intern",
    company: "The Developers Arena",
    location: "Remote",
    period: "Mar – Sept 2025",
    contribution:
      "Worked through the machine learning lifecycle, from preparing datasets to deploying a model.",
    highlights: [
      "Cleaned and transformed data with Python, NumPy and Pandas, then used exploratory analysis and statistical tests to investigate patterns.",
      "Built and evaluated regression, Random Forest and convolutional neural network models, completing an end-to-end ML project through deployment.",
    ],
    tags: ["Python", "Deep learning"],
  },
  {
    id: "experience-yori",
    // TODO(yori-impact): Add measured reporting hours saved or forecast accuracy,
    // with the baseline, time period and method. Leave empty until verified.
    impact: undefined,
    title: "Data Analyst",
    company: "JSYSC Holdings Ltd. · YORI",
    location: "London, UK",
    period: "Apr 2024 – Jun 2025",
    contribution:
      "Built a data-analysis project to make my own work at YORI easier, using sales, point-of-sale and inventory data.",
    highlights: [
      "Analysed purchasing and inventory patterns with Python, SQL and Excel, and applied demand forecasting to support stock and staffing decisions.",
      "Automated data cleaning and reporting to reduce repetitive manual work and make business insights easier to use.",
      "Started at YORI as a waitress, then progressed to team leader and supervisor. The data-analysis project I built for myself there led to my Data Analyst role at JSYSC Holdings.",
    ],
    tags: ["SQL", "Forecasting"],
  },
  {
    title: "Data Science Intern",
    company: "Unified Mentor Pvt. Ltd.",
    location: "Remote",
    period: "Feb – Aug 2024",
    contribution:
      "Prepared real-world datasets for analysis and communicated findings through models and visualisations.",
    highlights: [
      "Handled missing and inconsistent data, performed exploratory analysis and tuned machine learning models through hyperparameter adjustments.",
      "Created Tableau and Matplotlib visualisations to explain results and share findings with the team.",
    ],
    tags: ["Pandas", "Tableau"],
  },
  {
    title: "Web Developer",
    company: "Voran Services Pvt. Ltd.",
    period: "Feb 2021 – Feb 2022",
    contribution:
      "Built interfaces for the web and contributed to mobile application development.",
    highlights: [
      "Developed responsive websites using Bootstrap and modern front-end technologies, adapting layouts for different screen sizes.",
      "Worked on cross-platform mobile applications using Flutter.",
    ],
    tags: ["Flutter", "Bootstrap"],
  },
];

/** The role held now. Its title is the line under the name. */
export const currentRole = roles.find((role) => role.current) ?? roles[0];

/** Company positioning and product status checked against evaradh.com on 28 September 2026. */
export const company = {
  name: "Evaradh",
  url: "https://evaradh.com/",
  description: "A technology product company",
  location: "Pune, India",
  firstProduct: "Eve Compass",
};

export const school = {
  name: "Chintamani International School",
  shortName: "CIS",
  url: "https://chintamani-school.org/",
  location: "Parbhani, India",
};
