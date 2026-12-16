import { notFound } from 'next/navigation';
import { getProject } from 'apis/server';
import ProjectHero from '@/app/(main)/projects/[id]/_components/ProjectHero';
import ProjectFacts from '@/app/(main)/projects/[id]/_components/ProjectFacts';
import ProjectTabs from '@/app/(main)/projects/[id]/_components/ProjectTabs';
import ProjectScreenshots from '@/app/(main)/projects/[id]/_components/ProjectScreenshots';
import ProjectContent from '@/app/(main)/projects/[id]/_components/ProjectContent';
import { groupByHeading } from '@/app/(main)/projects/[id]/_components/projectSections';
import { Metadata } from 'next';

export const revalidate = 3600;

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await getProject(id);
  return {
    title: project?.data?.title ?? 'Project',
    description: project?.data?.description,
    keywords: project?.data?.tags,
  };
}

const ProjectPage = async ({ params }: ProjectPageProps) => {
  const { id } = await params;
  if (!id) notFound();
  const projectResponse = await getProject(id);
  const project = projectResponse?.data;
  if (!project) notFound();

  const sections = groupByHeading(project.content ?? '');
  const shotCount = project.imageUrls?.length ?? 0;
  const content = <ProjectContent sections={sections} />;

  return (
    <div className="reveal flex flex-col gap-6 py-4 md:gap-8">
      <ProjectHero project={project} />
      <ProjectFacts project={project} />

      {/* 스크린샷이 없으면 탭이 한 개뿐이라 의미가 없다. 본문만 그린다. */}
      {shotCount > 0 ? (
        <ProjectTabs
          shotCount={shotCount}
          story={content}
          shots={<ProjectScreenshots imageUrls={project.imageUrls} title={project.title} />}
        />
      ) : (
        content
      )}
    </div>
  );
};

export default ProjectPage;
