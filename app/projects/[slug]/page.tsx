import { notFound } from "next/navigation";
import { projects } from "@/types/project";
import { ProjectHero } from "@/components/project/ProjectHero";
import { ProjectChallenge } from "@/components/project/ProjectChallenge";
import { ProjectMotion } from "@/components/project/ProjectMotion";
import { ProjectTechnical } from "@/components/project/ProjectTechnical";
import { ProjectNext } from "@/components/project/ProjectNext";

export async function generateStaticParams() {
  return projects.map((p) => ({
    slug: p.slug,
  }));
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  console.log(slug);

  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="w-full bg-background">
      <ProjectHero
        label={project.label}
        year={project.year}
        title={project.title}
        subtitle={project.subtitle}
      />
      <ProjectChallenge
        title={project.challenge.title}
        description={project.challenge.description}
        services={project.services}
      />
      <ProjectMotion
        title={project.motion.title}
        subtitle={project.motion.subtitle}
        videoLabel={project.motion.videoLabel}
        duration={project.motion.duration}
        quality={project.motion.quality}
        thumbnail={project.motion.thumbnail}
      />
      <ProjectTechnical
        title={project.technical.title}
        ethos={project.technical.ethos}
        techStack={project.technical.techStack}
      />
      <ProjectNext
        title={project.nextProject.title}
        slug={project.nextProject.slug}
      />
    </div>
  );
}
