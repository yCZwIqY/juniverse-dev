import Image from 'next/image';
import { ProjectData } from 'apis';

interface ProjectHeroProps {
  project: ProjectData;
}

const Badge = ({ isToy }: { isToy?: boolean }) => (
  <span
    className={`rounded-[var(--radius-sm)] border px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-widest ${
      isToy
        ? 'border-[var(--color-hairline)] text-[var(--color-mute)]'
        : 'border-[var(--color-primary)]/50 bg-[var(--color-primary)]/10 text-[var(--color-primary)]'
    }`}
  >
    {isToy ? 'Mini' : 'Main'}
  </span>
);

const Links = ({ demoUrl, gitHubUrl }: { demoUrl?: string; gitHubUrl?: string }) => {
  if (!demoUrl && !gitHubUrl) return null;
  return (
    <div className="flex flex-wrap gap-2 pt-1">
      {demoUrl && (
        <a
          href={demoUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-opacity hover:opacity-90"
        >
          바로가기 ↗
        </a>
      )}
      {gitHubUrl && (
        <a
          href={gitHubUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-[var(--radius-sm)] border border-[var(--color-hairline)] bg-[var(--color-canvas)]/80 px-4 py-2 text-sm font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-primary)]"
        >
          GitHub ↗
        </a>
      )}
    </div>
  );
};

const Heading = ({ project }: ProjectHeroProps) => (
  <>
    <div className="flex items-center gap-3">
      <span className="eyebrow">Project</span>
      <Badge isToy={project.isToy} />
    </div>
    <h1 className="break-keep text-2xl font-bold leading-tight tracking-tight text-[var(--color-ink)] sm:text-3xl md:text-4xl">
      {project.title}
    </h1>
    {project.description && (
      <p className="max-w-2xl break-keep text-sm leading-relaxed text-[var(--muted-foreground)] md:text-base">
        {project.description}
      </p>
    )}
    <Links demoUrl={project.demoUrl} gitHubUrl={project.gitHubUrl} />
  </>
);

/**
 * 첫 스크린샷을 표지로 깔고 제목을 그 위에 얹는다.
 *
 * 표지는 imageUrls[0]을 쓴다. 관리자에서 순서를 바꿀 수 있으므로 첫 장이
 * 작성자가 고른 대표 이미지다. 비율은 신경 쓰지 않아도 된다. 전체 페이지
 * 캡처처럼 세로로 긴 장(1425x2450까지 있다)도 위쪽을 잘라 쓰면 그 사이트의
 * 헤더와 첫 화면이 나와서 표지 구실을 한다.
 *
 * 스크린샷이 한 장도 없으면 표지를 만들지 않는다. 7개 프로젝트 중 2개가
 * 그렇고, 빈 상자를 세우면 깨진 이미지만 380px 남는다.
 */
const ProjectHero = ({ project }: ProjectHeroProps) => {
  const cover = project.imageUrls?.[0];

  if (!cover) {
    return (
      <header className="flex flex-col gap-3 border-b border-[var(--color-hairline)] pb-5">
        <Heading project={project} />
      </header>
    );
  }

  return (
    <header className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-hairline)]">
      <div className="relative h-[260px] w-full md:h-[340px]">
        <Image
          src={cover}
          alt={`${project.title} 대표 화면`}
          fill
          priority
          sizes="(max-width: 1120px) 100vw, 1080px"
          className="object-cover object-top"
        />
      </div>
      {/*
        UI 스크린샷은 그 자체가 글자투성이라 옅은 그라데이션으로는 제목이 묻힌다.
        아래쪽을 거의 불투명하게 덮어야 읽힌다. 표지의 윗부분은 그대로 보인다.
      */}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] from-0% via-[var(--background)]/95 via-62% to-transparent to-100% md:via-50%" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2.5 p-5 md:p-7">
        <Heading project={project} />
      </div>
    </header>
  );
};

export default ProjectHero;
