export interface ProjectService {
  title: string;
  description: string;
}

export interface ProjectSection {
  title: string;
  description: string;
}

export interface ProjectTechStack {
  category: string;
  items: string[];
}

export interface Project {
  slug: string;
  id: string;
  label: string;
  year: string;
  title: string;
  subtitle: string;
  image: string;
  aspect: string;
  featured: boolean;
  services: ProjectService[];
  challenge: ProjectSection;
  motion: {
    title: string;
    subtitle: string;
    videoLabel: string;
    duration: string;
    quality: string;
    thumbnail: string;
  };
  technical: {
    title: string;
    ethos: string[];
    techStack: ProjectTechStack[];
  };
  nextProject: {
    title: string;
    slug: string;
  };
}

export const projects: Project[] = [
  {
    slug: "aether-structural",
    id: "01",
    label: "FEATURED",
    year: "2024",
    title: "AETHER STRUCTURAL",
    subtitle: "High-Performance Structural Engineering Interfaces",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop",
    aspect: "aspect-video",
    featured: true,
    challenge: {
      title: "Redefining structural visualization.",
      description: "Aether Structural required a paradigm shift in how engineers interact with complex 3D data. We built a high-performance interface that translates massive structural datasets into intuitive visual feedback, enabling real-time integrity assessments for large-scale architectural projects.",
    },
    services: [
      {
        title: "INTERFACE DESIGN",
        description: "Cinematic, high-density UI tailored for professional engineering environments.",
      },
      {
        title: "BACKEND ENGINEERING",
        description: "Distributed processing systems for real-time stress and load analysis simulations.",
      },
    ],
    motion: {
      title: "ENGINEERING IN MOTION",
      subtitle: "DIGITAL MOTION",
      videoLabel: "A deep dive into the 3D rendering pipeline and dynamic load balancing. Witness the intersection of physics and pixels.",
      duration: "03:15",
      quality: "4K UHD",
      thumbnail: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop",
    },
    technical: {
      title: "THE STRUCTURAL ENGINE",
      ethos: [
        "PRECISION: Every vertex and edge is calculated with sub-millimeter accuracy for mission-critical reliability.",
        "PERFORMANCE: Zero-lag interaction with million-polygon models via custom Three.js implementations.",
      ],
      techStack: [
        { category: "FRONTEND", items: ["REACT", "THREE.JS", "WEBGL"] },
        { category: "BACKEND", items: ["NODE.JS", "PYTHON", "RUST"] },
        { category: "INFRASTRUCTURE", items: ["AWS", "DOCKER", "TERRAFORM"] },
      ],
    },
    nextProject: {
      title: "LIQUID DYNAMICS",
      slug: "liquid-dynamics",
    },
  },
  {
    slug: "lumina-systems",
    id: "00",
    label: "CASE STUDY",
    year: "2024",
    title: "LUMINA SYSTEMS",
    subtitle: "Unified Data Intelligence Platforms",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop",
    aspect: "aspect-4/5",
    featured: false,
    challenge: {
      title: "Simplifying chaos into clarity.",
      description: "In an era of information overflow, Lumina Systems arrived with a singular mission: to consolidate fragmented data streams into a singular, high-fidelity neural interface for enterprise decision-making. We collaborated with their internal engineering teams to architect a visual language that mirrors the precision of their underlying ETL pipelines—robust, transparent, and undeniably efficient.",
    },
    services: [
      {
        title: "DATA VIZ",
        description: "Interactive dashboards that visualize complex multi-dimensional datasets with zero latency perception.",
      },
      {
        title: "BACKEND ENG.",
        description: "High-throughput ETL pipelines capable of processing petabytes of telemetry with global consistency.",
      },
    ],
    motion: {
      title: "THE SYSTEM IN MOTION",
      subtitle: "DIGITAL MOTION",
      videoLabel: "A 60fps exploration of the interface fluidity and real-time backend synchronization. Witness the architecture respond in real-time.",
      duration: "04:22",
      quality: "4K UHD",
      thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop",
    },
    technical: {
      title: "THE INVISIBLE ENGINE",
      ethos: [
        "DATA-FIRST ETHOS: We prioritize data integrity over decorative elements, ensuring the interface serves the information, never the other way around.",
        "HIGH-THROUGHPUT PIPELINES: Customized Kafka clusters engineered for zero-loss ingestion under extreme load spikes.",
        "GLOBAL EDGE COMPUTING: Decentralized compute nodes reduce latency to sub-50ms for users across six continents.",
      ],
      techStack: [
        { category: "FRONTEND", items: ["REACT", "TYPESCRIPT", "WEBGL"] },
        { category: "BACKEND", items: ["NODE.JS", "GO", "GRAPHQL"] },
        { category: "INFRASTRUCTURE", items: ["AWS", "KUBERNETES", "TERRAFORM"] },
      ],
    },
    nextProject: {
      title: "AETHER STRUCTURAL",
      slug: "aether-structural",
    },
  },
  {
    slug: "liquid-dynamics",
    id: "02",
    label: "CASE STUDY",
    year: "2023",
    title: "LIQUID DYNAMICS",
    subtitle: "Fluid Simulation for Modern Web Apps",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1964&auto=format&fit=crop",
    aspect: "aspect-4/5",
    featured: false,
    challenge: {
      title: "Capturing the essence of flow.",
      description: "Liquid Dynamics sought to bring high-fidelity fluid simulations to the browser without sacrificing performance. We engineered a custom GPGPU particle system that enables millions of fluid particles to react to user input in real-time, creating a deeply immersive brand experience.",
    },
    services: [
      {
        title: "MOTION DESIGN",
        description: "Physically-based animations that react dynamically to user scrolling and cursor movements.",
      },
      {
        title: "FRONTEND ENG.",
        description: "GPGPU-based fluid solvers implemented in GLSL for extreme browser-side performance.",
      },
    ],
    motion: {
      title: "THE FLOW IN MOTION",
      subtitle: "DIGITAL MOTION",
      videoLabel: "Exploring the fluid solver's response to complex turbulence and interaction. A study in harmony and physics.",
      duration: "02:44",
      quality: "4K UHD",
      thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1964&auto=format&fit=crop",
    },
    technical: {
      title: "THE FLUID SOLVER",
      ethos: [
        "IMMERSION: Motion that feels natural and organic, bridging the gap between digital and physical.",
        "OPTIMIZATION: Leveraging the GPU for complex math, keeping the main thread free for interaction.",
      ],
      techStack: [
        { category: "FRONTEND", items: ["NEXT.JS", "GLSL", "WEBGL"] },
        { category: "BACKEND", items: ["GO", "WEBSOCKETS"] },
        { category: "INFRASTRUCTURE", items: ["GOOGLE CLOUD", "KUBERNETES"] },
      ],
    },
    nextProject: {
      title: "CORE ARCHIVE",
      slug: "core-archive",
    },
  },
  {
    slug: "core-archive",
    id: "03",
    label: "IDENTITY",
    year: "2024",
    title: "CORE ARCHIVE",
    subtitle: "Digital Preservation of Cultural History",
    image: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2070&auto=format&fit=crop",
    aspect: "aspect-square",
    featured: false,
    challenge: {
      title: "Preserving the past, designing the future.",
      description: "Core Archive is a mission-driven project aimed at digitizing and preserving at-risk cultural artifacts. We designed a minimal yet authoritative digital vault that focuses on clarity, longevity, and high-fidelity representation of historical data.",
    },
    services: [
      {
        title: "BRANDING",
        description: "Establishing a visual identity that conveys trust, permanence, and historical significance.",
      },
      {
        title: "DIGITAL STRATEGY",
        description: "Architecting a long-term data preservation strategy and accessible discovery interface.",
      },
    ],
    motion: {
      title: "THE ARCHIVE IN MOTION",
      subtitle: "DIGITAL MOTION",
      videoLabel: "A showcase of the archival discovery interface and its adaptive typography system. Minimalist design meets complex data.",
      duration: "05:10",
      quality: "4K UHD",
      thumbnail: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2070&auto=format&fit=crop",
    },
    technical: {
      title: "THE VAULT ARCHITECTURE",
      ethos: [
        "CLARITY: Content-first design that removes distractions and highlights historical significance.",
        "LONGEVITY: Built on open standards and resilient infrastructure for decades of accessibility.",
      ],
      techStack: [
        { category: "FRONTEND", items: ["REACT", "TAILWIND", "GSAP"] },
        { category: "BACKEND", items: ["PYTHON", "DJANGO", "POSTGRES"] },
        { category: "INFRASTRUCTURE", items: ["VERCEL", "S3", "CLOUDFRONT"] },
      ],
    },
    nextProject: {
      title: "LUMINA SYSTEMS",
      slug: "lumina-systems",
    },
  },
];
