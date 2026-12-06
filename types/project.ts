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

// The invented projects that lived here were removed in Phase 0.
// Real case studies are in content/site.ts (clients). Phase 3 replaces
// these types with a smaller case-study shape.
