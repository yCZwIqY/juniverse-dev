import EditorViewer from '@/app/(main)/_components/EditorViewer';

import type { ProjectSection } from './projectSections';

interface ProjectContentProps {
  sections: ProjectSection[];
}

const headingSize = (level: ProjectSection['level']) => {
  if (level === 1) return 'text-xl font-bold';
  if (level === 2) return 'text-lg font-bold';
  return 'text-base font-semibold';
};

const ProjectContent = ({ sections }: ProjectContentProps) => (
  <section className="flex flex-col gap-3">
    {sections.map((section) => (
      <article
        key={section.id}
        id={section.id}
        // 레일 목차가 여기로 뛰어온다. 헤더가 제목을 가리지 않게 여유를 둔다.
        className="flex scroll-mt-32 flex-col gap-1.5"
      >
        <div className="flex items-center gap-3 px-1">
          <div className="h-5 w-[3px] shrink-0 rounded-full bg-[var(--color-primary)]" />
          <h2 className={`break-keep text-[var(--color-ink)] ${headingSize(section.level)}`}>
            {section.title}
          </h2>
        </div>
        <div className="overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-canvas)]">
          <EditorViewer content={section.bodyHtml} />
        </div>
      </article>
    ))}
  </section>
);

export default ProjectContent;
