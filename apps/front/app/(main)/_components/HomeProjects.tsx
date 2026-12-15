import Image from 'next/image';
import Link from 'next/link';
import { ProjectData } from 'apis';

interface HomeProjectsProps {
  projects: ProjectData[];
}

/** 홈에 세우는 대표 프로젝트. 썸네일이 있는 콘텐츠는 이 사이트에서 프로젝트뿐이다. */
const HomeProjects = ({ projects }: HomeProjectsProps) => {
  if (projects.length === 0) return null;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {projects.map((project) => (
        <Link
          key={project.id}
          href={`/projects/${project.id}`}
          prefetch={false}
          className="glass-card flex flex-col gap-3 p-4 transition-colors hover:border-[var(--color-primary)]"
        >
          <div className="relative aspect-video overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-surface-soft)]">
            {project.imageUrls?.[0] && (
              <Image
                src={project.imageUrls[0]}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            )}
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-[var(--color-ink)]">{project.title}</h3>
            <p className="text-sm text-[var(--color-body)] leading-relaxed">{project.description}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {project.tags.slice(0, 4).map((tag) => (
                <span key={tag} className="chip text-xs">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default HomeProjects;
