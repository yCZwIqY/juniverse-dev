'use client';

import { ReactNode, useId, useState } from 'react';

interface ProjectTabsProps {
  shotCount: number;
  story: ReactNode;
  shots: ReactNode;
}

type TabKey = 'story' | 'shots';

/**
 * 소개와 스크린샷을 탭으로 나눈다.
 *
 * 예전에는 스크린샷이 본문 위에 세로로 쌓였다. 8장인 프로젝트에서는 그게
 * 2218px이라 본문이 4.18화면 아래에서 시작했다. 탭으로 나누면 스크린샷이
 * 몇 장이든 본문 시작 위치가 그대로다.
 *
 * 두 패널 모두 서버에서 렌더한 결과를 props로 받는다. 본문은 tiptap 뷰어를
 * 거치므로 여기서 다시 그리면 클라이언트 번들이 커진다.
 */
const ProjectTabs = ({ shotCount, story, shots }: ProjectTabsProps) => {
  const [active, setActive] = useState<TabKey>('story');
  const base = useId();

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'story', label: '소개' },
    { key: 'shots', label: `스크린샷 ${shotCount}` },
  ];

  return (
    <section className="flex flex-col gap-5">
      <div role="tablist" aria-label="프로젝트 내용" className="flex gap-1 border-b border-[var(--color-hairline)]">
        {tabs.map(({ key, label }) => {
          const selected = active === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              id={`${base}-${key}-tab`}
              aria-selected={selected}
              aria-controls={`${base}-${key}-panel`}
              onClick={() => setActive(key)}
              className={`-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                selected
                  ? 'border-[var(--color-primary)] text-[var(--color-ink)]'
                  : 'border-transparent text-[var(--color-mute)] hover:text-[var(--color-ink)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/*
        숨긴 패널도 DOM에 남긴다. hidden 속성만 바꾸면 탭을 오갈 때 tiptap
        뷰어가 다시 마운트되지 않고, 스크롤 위치와 코드 하이라이팅이 유지된다.
      */}
      <div role="tabpanel" id={`${base}-story-panel`} aria-labelledby={`${base}-story-tab`} hidden={active !== 'story'}>
        {story}
      </div>
      <div role="tabpanel" id={`${base}-shots-panel`} aria-labelledby={`${base}-shots-tab`} hidden={active !== 'shots'}>
        {shots}
      </div>
    </section>
  );
};

export default ProjectTabs;
