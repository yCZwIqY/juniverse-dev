import Link from 'next/link';

import HeroCard from '@/app/(main)/_components/HeroCard';
import ContactSection from '@/app/(main)/_components/ContactSection';
import LatestPosts from '@/app/(main)/_components/LatestPosts';
import HomeProjects from '@/app/(main)/_components/HomeProjects';
import { getProjects, getRecentPosts } from 'apis/server';

export const revalidate = 300;

const SectionHead = ({ eyebrow, title, href, more }: { eyebrow: string; title: string; href: string; more: string }) => (
  <div className="flex items-baseline justify-between gap-3">
    <div>
      <div className="eyebrow mb-1">{eyebrow}</div>
      <h2 className="text-2xl font-bold text-[var(--color-ink)]">{title}</h2>
    </div>
    <Link
      href={href}
      prefetch={false}
      className="text-sm text-[var(--muted-foreground)] hover:text-[var(--color-ink)] transition-colors"
    >
      {more} →
    </Link>
  </div>
);

const MainPage = async () => {
  const [posts, projects] = await Promise.all([getRecentPosts(), getProjects()]);
  const mainProjects = (projects?.items ?? []).filter((project) => !project.isToy).slice(0, 2);

  return (
    <div className="py-4 flex flex-col gap-[var(--spacing-section)]">
      <HeroCard />

      <section className="color-block-section flex flex-col gap-6 reveal">
        <SectionHead eyebrow="Recent" title="최근 포스트" href="/posts" more="전체글 보기" />
        <LatestPosts posts={posts ?? []} />
      </section>

      {mainProjects.length > 0 && (
        <section className="color-block-section flex flex-col gap-6 reveal">
          <SectionHead eyebrow="Work" title="프로젝트" href="/projects" more="전체 보기" />
          <HomeProjects projects={mainProjects} />
        </section>
      )}

      <ContactSection />
    </div>
  );
};

export default MainPage;
