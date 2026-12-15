import { Metadata } from 'next';
import MyInfoSection from '@/app/(main)/about-me/_components/MyInfoSection';
import CareerSection from '@/app/(main)/about-me/_components/CareerSection';
import GithubSection from '@/app/(main)/about-me/_components/GithubSection';
import ExperienceSection from '@/app/(main)/about-me/_components/ExperienceSection';
import SkillsSection from '@/app/(main)/about-me/_components/SkillsSection';
import EducationSection from '@/app/(main)/about-me/_components/EducationSection';

export const metadata: Metadata = {
  title: 'About Me',
  description: 'React · Vue · TypeScript 기반 웹 개발자 이지윤의 소개와 경력. B2B 업무 시스템, AI 서비스 연동, 프론트엔드 아키텍처 및 배포·운영 경험을 소개합니다.',
};

export const revalidate = 3600;

/**
 * 이력서 한 장. 본문 열에 경력과 해결한 문제, 우측 레일에 기술과 학력과 연락처를 둔다.
 * 세로로 여섯 섹션을 쌓던 때보다 짧아지고, 긴 경력 설명이 읽기 좋은 폭으로 줄어든다.
 */
const AboutMePage = () => {
  return (
    <div className="py-4 reveal">
      <article className="glass-card flex flex-col gap-7 p-5 md:p-8">
        <MyInfoSection />

        <div className="grid gap-8 lg:grid-cols-[1fr_260px] lg:gap-10">
          <div className="flex flex-col gap-8 min-w-0">
            <CareerSection />
            <ExperienceSection />
          </div>

          <aside className="flex flex-col gap-8 lg:border-l lg:border-[var(--color-hairline)] lg:pl-8">
            <SkillsSection />
            <EducationSection />
            <section className="flex flex-col gap-4">
              <div>
                <div className="eyebrow mb-1">Contact</div>
                <h2 className="text-lg font-bold text-[var(--color-ink)]">연락</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <a className="contact-pill text-sm" href="mailto:ljy10499@gmail.com">
                  Email
                </a>
                <a
                  className="contact-pill text-sm"
                  href="https://github.com/yCZwIqY"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub ↗
                </a>
              </div>
            </section>
          </aside>
        </div>

        <GithubSection />
      </article>
    </div>
  );
};

export default AboutMePage;
