// ─────────────────────────────────────────────────────────────
// CONTENT ONLY. All text on the site lives here.
// Edit this file to change what the site says; never put layout
// or styling here. Owned by: content agent (see AGENTS.md).
// Source of truth for facts: the owner's CV.
// ─────────────────────────────────────────────────────────────
window.PORTFOLIO = {
  name: "Harsh Upadhyay",
  role: "Full-Stack Software Engineer",
  location: "Athlone, Ireland",
  tagline:
    "I build secure, real-time applications and the cloud infrastructure they run on: React and Next.js on the front, Node, Python and Go behind it, AWS and Terraform underneath.",
  links: {
    github: "https://github.com/Harshupadhyay-10",
    linkedin: "https://www.linkedin.com/in/harsh-upadhyay-se",
    email: "contact@harsh-upadhyay.com",
    phone: "+353 89 200 4810",
    resume: "", // TODO: add a public PDF at assets/resume.pdf
  },

  greeting: "Hi.",
  greetingName: "I'm Harsh.",
  heroEyebrow: "Software engineer",
  heroHeadline: "Full-stack. Cloud. Secure by design.",
  heroAvailability: "Available now in Athlone, Ireland. Open to full-stack and cloud engineering roles.",
  heroCta: "Get in touch",
  heroCta2: "See my work ›",

  highlightsTitle: "At a glance",
  highlights: [
    { value: "MSc", label: "Software Engineering, TUS Athlone" },
    { value: "5", label: "projects designed and built" },
    { value: "AWS", label: "Certified Cloud Practitioner" },
    { value: "8", label: "containers running in my home lab" },
  ],

  contactLabels: {
    name: "Name",
    phone: "Phone",
    email: "Email",
    location: "Location",
  },

  about: [
    "I'm a full-stack software engineer with an MSc in Software Engineering from the Technological University of the Shannon (TUS). I enjoy owning a system end to end: API design, authentication, database schema, the interface, and the cloud it's deployed to.",
    "Much of my work leans toward security: session binding and identity checks for distributed workers, row-level security in Postgres, and hands-on training in network attack detection. Right now I'm working with AWS infrastructure as code as a cloud engineering intern, having recently concluded a funded student fellowship researching the ethical use of generative AI in academic assessment at TUS.",
  ],

  skills: {
    "Languages & Frameworks": ["JavaScript", "TypeScript", "Python", "Go", "Swift", "React", "Next.js", "Node.js", "Express", "FastAPI"],
    "Cloud & Infrastructure": ["AWS (EC2, S3, VPC, CloudWatch, CloudTrail)", "Terraform", "CloudFormation", "Docker", "CI/CD"],
    "Databases & APIs": ["PostgreSQL", "MongoDB", "SQLite", "Supabase", "REST", "WebSockets", "Server-Sent Events", "React Query"],
    Engineering: ["API & systems design", "Secure auth & sessions", "SQL/NoSQL data modelling", "Generative AI tooling"],
  },

  projects: [
    {
      title: "Secure Workflow Orchestration for Immersive Media",
      summary:
        "A security layer for Netflix Conductor that removes implicit worker trust by adding identity checks and session binding to every task.",
      highlights: [
        "Live-demonstrated five attacks: tampered tokens, replay, rogue workers, expired tokens and stage mismatches",
        "100% detection with zero false positives",
        "No measurable slowdown to legitimate task execution",
      ],
      tags: ["Python", "Netflix Conductor", "JWT", "aiohttp", "SSE", "React", "Docker"],
      repo: "https://github.com/Harshupadhyay-10/immersive-media-orchestration",
      live: "",
      status: "MSc project",
    },
    {
      title: "SwipeHire",
      summary:
        "A real-time job matching platform connecting recruiters and job seekers through a swipe-based, mutual-interest workflow.",
      highlights: [
        "Multi-step authentication with role-based onboarding",
        "Mutual-interest matching on PostgreSQL with Row Level Security",
        "Real-time updates via Supabase and React Query",
      ],
      tags: ["React", "TypeScript", "Supabase", "PostgreSQL", "RLS"],
      repo: "",
      live: "",
      status: "",
    },
    {
      title: "Uptimer",
      summary:
        "A concurrent URL uptime monitor in Go. Checks targets in parallel, stores every result in SQLite and exposes a REST API, with a background scheduler.",
      highlights: [
        "Fan-out/fan-in concurrency with goroutines and channels",
        "Records status code, latency, timestamp and errors per check",
        "Standard library router, pure-Go SQLite, graceful shutdown",
      ],
      tags: ["Go", "SQLite", "REST", "Concurrency"],
      repo: "https://github.com/Harshupadhyay-10/uptimer",
      live: "",
      status: "",
    },
    {
      title: "Logistics Tracking Platform",
      summary:
        "An end-to-end shipment booking and tracking system built for a logistics company in India, with role-based access for admins, employees and customers.",
      highlights: [
        "Mode-prefixed tracking numbers and a public status timeline",
        "Automated email notifications with a direct tracking link",
        "Per-shipment buy/sell rates with automatic margin calculation",
      ],
      tags: ["React", "Node.js", "Express", "MongoDB"],
      repo: "https://github.com/Harshupadhyay-10/Shipment_tracking_System",
      live: "",
      status: "Client project",
    },
    {
      title: "DevDeck",
      summary:
        "A customizable button deck for developers. Run it on an iPhone or iPad and trigger git commands, scripts and app launches on your Mac over the local network.",
      highlights: [
        "No accounts, no analytics, no servers: everything stays on the LAN",
        "Phone sends action IDs only; commands are defined and stored on the Mac",
        "Native Apple frameworks with zero third-party dependencies",
      ],
      tags: ["Swift", "SwiftUI", "iOS", "macOS", "Networking"],
      repo: "https://github.com/Harshupadhyay-10/DevDeck",
      live: "",
      status: "In progress",
    },
  ],

  // Projects owned by other people or teams that Harsh contributes to.
  // TODO (owner): add one line on what you personally worked on in each.
  contributionsTitle: "Projects I've contributed to",
  contributions: [
    {
      title: "Evercatch",
      summary:
        "A universal webhook relay platform for developers, built by the Evercatch team. It captures, verifies and relays webhooks reliably without dropping events.",
      highlights: [
        "Universal ingestion with signature verification and a unified event schema",
        "Durable delivery pipeline with exponential backoff retries",
        "Async Python 3.12 and FastAPI backend with Alembic migrations, background workers and PostgreSQL",
      ],
      tags: ["FastAPI", "Python", "Webhooks", "PostgreSQL", "Docker"],
      repo: "",
      live: "https://evercatch.dev",
      status: "Contributor",
    },
    {
      title: "Cosmic Pods",
      summary:
        "An interactive 3D simulator for designing space habitats, built as a team for the NASA Space Apps Challenge 2025. Arrange modules and score each layout.",
      highlights: [
        "Drag-and-drop habitat modules in a 3D orbital scene",
        "Real-time scoring for efficiency, comfort, safety and balance",
        "Snapshot images and PDF score reports",
      ],
      tags: ["React", "Three.js", "React Three Fiber", "JavaScript"],
      repo: "https://github.com/gopalkrishnarathod20/COSMIC-PODS",
      live: "",
      status: "Team project",
    },
  ],

  experience: [
    {
      title: "AWS Cloud Engineer Intern",
      org: "Internspot Innovation",
      period: "Jul 2026 - Present",
      points: [
        "Design, deploy and maintain AWS infrastructure across EC2, S3 and VPC for cloud-based application environments.",
        "Automate repeatable deployments with Infrastructure as Code using Terraform and CloudFormation.",
      ],
    },
    {
      title: "Student Researcher",
      org: "Technological University of the Shannon",
      period: "Feb 2026 - Oct 2026",
      points: [
        "Selected for a fully funded student fellowship investigating the ethical use of generative AI in academic contexts.",
        "Researched GenAI integration into project-module assessment and its use for documentation analysis as a research method.",
      ],
    },
    {
      title: "Graphic Designer",
      org: "Study Aspiration",
      period: "Nov 2024 - Mar 2025",
      points: [
        "Designed social and virtual creative assets, and built the organisation's website from scratch.",
      ],
    },
    {
      title: "Cyber Security / Ethical Hacking Intern",
      org: "Acmegrade Pvt. Ltd",
      period: "May 2024 - Jun 2024",
      points: [
        "Practical training in core security concepts, MITM techniques, and detecting, preventing and defending against network attacks.",
      ],
    },
  ],

  education: [
    {
      degree: "MSc Software Engineering, Second Class Honours",
      school: "Technological University of the Shannon (TUS), Athlone",
      period: "2025 - 2026",
    },
    {
      degree: "Bachelor of Computer Applications (BCA)",
      school: "Amity University, Noida, India",
      period: "2022 - 2025",
    },
  ],

  certifications: [
    "AWS Certified Cloud Practitioner",
    "JPMorganChase Software Engineering Job Simulation",
    "Python Bootcamp",
  ],

  footerCollab:
    "Vibe-coded by Claude and Antigravity under patient human supervision (who had to remind them repeatedly not to drop the 3D desk into the void).",
};
