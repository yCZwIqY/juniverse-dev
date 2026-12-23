'use client';
import { useEffect, useState } from 'react';
import { HeadingEntry, readHeadings, resolveActiveIndex } from './quickMenuHeadings';

interface QuickMenusProps {
  /**
   * 본문 HTML. 목록을 여기서 만들지는 않는다. 글이 바뀌었다는 신호로만 쓴다.
   * 같은 라우트에서 id만 바뀌면 이 컴포넌트는 다시 마운트되지 않는다.
   */
  content: string;
}

/**
 * 제목이 이 선을 넘어가면 '읽는 중'으로 친다. 헤더 바로 아래 첫 줄이다.
 * 목차를 눌렀을 때 제목이 멈추는 자리도 같은 선이라, 누른 줄과 켜지는 줄이
 * 항상 같은 줄이다.
 */
const ACTIVE_LINE = 96;

const HEADING_STYLE_MAP: Record<number, string> = {
  1: 'text-[15px]',
  2: 'text-[14px] pl-1',
  3: 'text-[13px] pl-2',
  4: 'text-[12px] pl-3',
  5: 'text-[11px] pl-4',
  6: 'text-[10px] pl-5',
};

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const QuickMenus = ({ content }: QuickMenusProps) => {
  const [headings, setHeadings] = useState<HeadingEntry[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const container = document.querySelector('[data-editor-viewer]');
    if (!container) return;

    // 본문은 tiptap이 클라이언트에서 그린다. 첫 렌더에는 제목이 아직 없을 수
    // 있어서, 본문이 채워질 때 다시 읽는다.
    const sync = () => setHeadings(readHeadings(container));
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [content]);

  useEffect(() => {
    if (!headings.length) return;

    let frame = 0;
    const sync = () => {
      frame = 0;
      setActiveIndex(resolveActiveIndex(headings.map(({ element }) => element.getBoundingClientRect().top), ACTIVE_LINE));
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(sync);
    };

    sync();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [headings]);

  const onClick = ({ element }: HeadingEntry) => {
    // 키보드로 왔으면 제목에 포커스를 남긴다. 그 자리에서 이어 읽을 수 있다.
    element.tabIndex = -1;
    element.focus({ preventScroll: true });
    window.scrollTo({
      top: element.getBoundingClientRect().top + window.scrollY - ACTIVE_LINE,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <div className={'glass-card rounded-lg p-8 hidden xl:block !fixed top-32 right-2 max-w-[400px] w-[calc((100dvw_-_1200px)_/_2)] overflow-auto break-words max-h-[calc(100vh_-_10rem)]'}>
      <ul className={'flex flex-col gap-2 overflow-y-auto'}>
        {headings.map((entry, index) => (
          <li key={index} className={`font-bold ${HEADING_STYLE_MAP[entry.level]} ${activeIndex !== index ? 'text-gray-500' : ''}`}>
            <button
              type="button"
              className="text-left w-full cursor-pointer hover:opacity-80"
              onClick={() => onClick(entry)}
            >
              {entry.text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default QuickMenus;
