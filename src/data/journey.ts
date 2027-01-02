// Adapted from Radhika's supplied personal story. Dates are used only where
// already confirmed by her CV. Future ideas are not presented as shipped work.
export const journey = [
  {
    id: "foundation",
    place: "Aurangabad",
    period: "2017–2021",
    title: "First, a curiosity for how things work.",
    paragraphs: [
      "I started with Computer Science and Engineering at MGM’s Jawaharlal Nehru Engineering College. I wanted to understand what happened behind the screen and learn how to build things myself.",
      "That curiosity led me towards artificial intelligence. There was a lot more I wanted to learn, and it would take me much further from home.",
    ],
    note: "Computer science gave me a place to start.",
    link: {
      href: "/work/gesture-wheelchair",
      label: "Explore my embedded systems work",
    },
  },
  {
    id: "london",
    place: "London",
    period: "2022–2023",
    title: "A new city. A deeper dive into AI.",
    paragraphs: [
      "I moved to the UK for an MSc in Artificial Intelligence at Queen Mary University of London. My world filled with machine learning, computer vision, natural language processing and robotics.",
      "I trained networks, explored how models learn and worked on robot motion. Living in a new country meant learning plenty outside the classroom, too.",
    ],
    note: "The more I understood, the more I wanted to make.",
    link: {
      href: "/work/image-classification",
      label: "Explore my machine learning work",
    },
  },
  {
    id: "unexpected",
    place: "London, still",
    period: "Beyond the classroom",
    title: "Learning to believe in myself again.",
    paragraphs: [
      "Before YORI, I worked at GAIL’s Bakery in London. I started as an assistant baker and became head baker in four months. At YORI, I later moved from waitress to team leader, then supervisor, and worked with sales, inventory and forecasting.",
      "There was a time when nothing seemed to be going well in my career. I lost faith in myself and questioned whether I was capable of doing anything. That was part of my London story, too.",
      "Then I decided to stand up for myself. I built a data-analysis project at YORI to make my own work easier. I used Python, SQL and Excel to analyse sales and inventory, automate reporting and work on demand forecasting. That project, built for myself, is what led to my Data Analyst job at JSYSC Holdings.",
    ],
    note: "I stood up for myself, and I built something.",
    link: {
      href: "https://cv.radhikakd.com/#experience",
      label: "See the YORI data-analysis work",
    },
  },
  {
    id: "home",
    place: "Parbhani",
    period: "Back in India",
    title: "The next problem was closer to home.",
    paragraphs: [
      "I always knew I would end up in education. My family owns a school, so I decided to move back to India and started managing it: Chintamani International School.",
      "Once I was running it day to day, I began to see problems that technology could handle easily, so I started automating them. Then I talked to our parents and teachers and found there were more problems still. That is how Eve Compass came into the picture.",
      "Working in education has also made me think about what children need beyond marks: confidence, creativity and the ability to keep learning.",
    ],
    note: "A school became the place where I could put my ideas to work.",
    link: {
      href: "/work/school-platform",
      label: "See what I built for the school",
    },
  },
  {
    id: "evaradh",
    place: "Evaradh",
    period: "Building now · Based in Pune",
    title: "Evolution, with my name in it.",
    paragraphs: [
      "While I was building Eve Compass, I realised these were probably problems many schools face, not just ours. I could share the product with other schools too.",
      "I also knew I would keep creating products that actually help people through technology. So I decided to start Evaradh. The name means Evolution by Radhika.",
      "I want to keep getting better as an AI engineer while building useful products. Running a company, leading at a school and writing software give me different ways to do that.",
    ],
    note: "The question I keep returning to: what could work better?",
    link: { href: "https://evaradh.com/", label: "Visit Evaradh" },
  },
  {
    id: "next",
    place: "What’s next?",
    period: "Ideas in progress",
    title: "There is room for another chapter.",
    paragraphs: [
      "Legal tools, agriculture and better digital banking experiences are some of the directions I’ve been thinking about.",
      "These are explorations, each at its own stage. I don’t have every next step mapped out. I do know I want to keep building, learning and improving what I make.",
    ],
    note: "Everything can evolve. Including me.",
    link: { href: "#contact", label: "Be part of the next chapter" },
  },
] as const;
