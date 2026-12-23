'use client';
import { useEffect, useRef, useState } from 'react';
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

/** 들여쓰기 한 칸. 레벨이 아니라 depth에 곱한다. */
const INDENT_STEP = 12;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const QuickMenus = ({ content }: QuickMenusProps) => {
  const [headings, setHeadings] = useState<HeadingEntry[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listRef = useRef<HTMLUListElement>(null);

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
      const tops = headings.map(({ element }) => element.getBoundingClientRect().top);
      setActiveIndex(resolveActiveIndex(tops, ACTIVE_LINE));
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

  // 목차가 길면 켜진 줄이 목차 바깥으로 밀려난다. 본문 스크롤은 건드리지
  // 않고 목차 안에서만 끌어온다.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const item = list.children[activeIndex];
    if (!(item instanceof HTMLElement)) {
      // 첫 제목에 닿기 전이다. 목차도 맨 위로 돌려 둔다.
      list.scrollTop = 0;
      return;
    }

    const above = item.offsetTop < list.scrollTop;
    const below = item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight;
    if (above || below) list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
  }, [activeIndex]);

  const onClick = ({ element }: HeadingEntry) => {
    // 키보드로 왔으면 제목에 포커스를 남긴다. 그 자리에서 이어 읽을 수 있다.
    element.tabIndex = -1;
    element.focus({ preventScroll: true });
    window.scrollTo({
      top: element.getBoundingClientRect().top + window.scrollY - ACTIVE_LINE,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  if (!headings.length) return null;

  return (
    <nav
      aria-label="목차"
      /*
       * 본문은 body의 max-w-[1120px] 안에 있다. 목차는 그 오른쪽 여백에
       * 붙는다. 본문 끝에서 1.5rem 떨어뜨리고, 남은 자리에서 화면 끝 여백
       * 1.5rem을 더 뺀 만큼을 폭으로 쓰되 16rem을 넘지 않는다.
       *
       * 기준은 100dvw가 아니라 50%다. dvw는 세로 스크롤바 폭까지 세기 때문에
       * 목차가 스크롤바 밑으로 9px까지 파고든다.
       *
       * 2xl(1536px)에서 152px이 나온다. 그보다 좁으면 한 줄에 글자가 몇 자
       * 안 들어가 읽을 수 없으니 아예 띄우지 않는다.
       */
      className={
        'glass-card !fixed top-24 left-[calc(50%_+_560px_+_1.5rem)] hidden w-[min(16rem,calc(50%_-_560px_-_3rem))] max-h-[calc(100dvh_-_8rem)] flex-col gap-3 px-4 py-4 2xl:flex'
      }
    >
      {/* eyebrow는 대문자 변환과 넓은 자간이 붙어 있어 한글이 들어가면
          깨진다. 사이트의 다른 eyebrow와 똑같이 영문으로 둔다. */}
      <p className={'eyebrow shrink-0'}>On this page</p>
      {/* min-h-0이 없으면 flex 자식이 내용만큼 늘어나서, 긴 목차가 카드
          밖으로 넘치고 glass-card의 overflow:hidden에 잘린다. */}
      <ul
        className={
          'relative flex min-h-0 flex-col overflow-y-auto border-l border-[var(--color-hairline)] [scrollbar-color:var(--color-hairline)_transparent] [scrollbar-width:thin]'
        }
        ref={listRef}
      >
        {headings.map((entry, index) => (
          <li key={index} className={'-ml-px'}>
            <button
              type="button"
              aria-current={activeIndex === index ? 'true' : undefined}
              title={entry.text}
              style={{ paddingLeft: `${INDENT_STEP * (entry.depth + 1)}px` }}
              className={[
                // line-clamp이 display를 -webkit-box로 잡는다. block을 같이
                // 주면 서로 덮어써서 줄 수 제한이 풀린다.
                'w-full cursor-pointer border-l-2 py-1.5 pr-2 text-left text-[13px] leading-5 break-words line-clamp-2 transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[var(--color-primary)]',
                // 굵기는 깊이로만 정한다. 활성 여부로 바꾸면 스크롤할 때마다
                // 줄 길이가 흔들린다.
                entry.depth === 0 ? 'font-semibold' : 'font-normal',
                activeIndex === index
                  ? 'border-[var(--color-primary)] text-[var(--color-ink)]'
                  : 'border-transparent text-[var(--color-mute)] hover:border-[var(--color-hairline)] hover:text-[var(--color-ink)]',
              ].join(' ')}
              onClick={() => onClick(entry)}
            >
              {entry.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default QuickMenus;
