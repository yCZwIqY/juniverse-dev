import { ProjectData } from 'apis';

interface ProjectFactsProps {
  project: ProjectData;
}

const formatPeriod = (start?: string, end?: string) => {
  const s = start?.trim();
  const e = end?.trim();
  if (s && e) return `${s} – ${e}`;
  if (s) return `${s} – 진행중`;
  return e || null;
};

const Fact = ({ label, value }: { label: string; value: string }) => (
  <span className="flex items-center gap-2">
    <span className="font-mono text-[0.65rem] uppercase tracking-widest text-[var(--color-mute)]">
      {label}
    </span>
    <span className="text-[var(--color-ink)]">{value}</span>
  </span>
);

/**
 * 포지션, 역할, 기간을 한 줄로 늘어놓는다.
 *
 * 예전에는 5줄짜리 표였는데, 값이 '100%'나 '풀스택 개발'처럼 한 단어라
 * 245px을 쓰면서 정작 중요한 링크 두 개를 표 아래쪽에 묻어버렸다.
 * 링크는 표지로 올라갔고 여기는 보조 정보만 남긴다.
 *
 * 값이 없는 항목은 아예 그리지 않는다. 빈 라벨만 남으면 읽는 사람이
 * 값을 찾느라 멈춘다.
 */
const ProjectFacts = ({ project }: ProjectFactsProps) => {
  const period = formatPeriod(project.startDate, project.endDate);
  const tags = project.tags ?? [];
  const hasFacts = Boolean(project.position || project.contribution || period);

  if (!hasFacts && tags.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      {hasFacts && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          {project.position && <Fact label="포지션" value={project.position} />}
          {project.contribution && <Fact label="역할" value={project.contribution} />}
          {period && <Fact label="기간" value={period} />}
        </div>
      )}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span key={tag} className="chip cursor-default select-none text-xs">
              {tag}
            </span>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProjectFacts;
