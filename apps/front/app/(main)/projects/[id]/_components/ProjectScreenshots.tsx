'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from 'components';

import ProjectScreenshotItem from '@/app/(main)/projects/[id]/_components/ProjectScreenshotItem';

interface ProjectScreenshotsProps {
  imageUrls?: string[];
  title: string;
}

/**
 * 스크린샷 탭의 내용. 한 장도 없으면 탭 자체가 생기지 않으므로
 * 여기서 빈 상태를 그릴 일은 없다.
 *
 * 카드를 누르면 새 창 대신 모달로 원본을 띄운다. 새 창은 사이트를 떠나게
 * 만들고, 여러 장을 훑어보려면 매번 닫고 돌아와야 한다.
 */
const ProjectScreenshots = ({ imageUrls = [], title }: ProjectScreenshotsProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // 닫히는 시점에는 openIndex가 이미 null이다. 마지막으로 보던 장을 따로 들고 있는다.
  const lastIndexRef = useRef(0);
  const total = imageUrls.length;

  const open = useCallback((index: number) => {
    lastIndexRef.current = index;
    setOpenIndex(index);
  }, []);

  const step = useCallback(
    (delta: number) => {
      setOpenIndex((current) => {
        if (current === null) return current;
        // 끝에서 반대쪽으로 넘어간다. 마지막 장에서 멈추면 되돌아가야 한다.
        const next = (current + delta + total) % total;
        lastIndexRef.current = next;
        return next;
      });
    },
    [total],
  );

  useEffect(() => {
    if (openIndex === null) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    };

    // Escape와 바깥 클릭으로 닫는 것, 포커스 가두기, 스크롤 잠금은
    // Radix Dialog가 맡는다. 여기서는 좌우 이동만 더한다.
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIndex, step]);

  if (total === 0) return null;

  const current = openIndex === null ? null : imageUrls[openIndex];

  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {imageUrls.map((url, index) => (
          <ProjectScreenshotItem
            key={`${url}-${index}`}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            imageUrl={url}
            alt={`${title} 스크린샷 ${index + 1}`}
            onOpen={() => open(index)}
          />
        ))}
      </div>

      <Dialog open={openIndex !== null} onOpenChange={(next) => !next && setOpenIndex(null)}>
        <DialogContent
          className="max-w-none border-none bg-transparent p-0 sm:max-w-none"
          // DialogTrigger 없이 open을 직접 다루면 Radix가 돌려줄 곳을 모른다.
          // 기본 동작을 막고 마지막으로 보던 장의 카드로 보낸다.
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            cardRefs.current[lastIndexRef.current]?.focus();
          }}
        >
          <DialogTitle className="sr-only">
            {title} 스크린샷 {(openIndex ?? 0) + 1}
          </DialogTitle>

          {current && (
            <div className="flex flex-col items-center gap-3">
              <div className="relative h-[78vh] w-[92vw] max-w-[1400px]">
                <Image
                  src={current}
                  alt={`${title} 스크린샷 ${(openIndex ?? 0) + 1}`}
                  fill
                  sizes="92vw"
                  // 비율이 0.58에서 1.6까지 섞여 있다. contain으로 원본을 잘리지 않게 담는다.
                  className="object-contain"
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-[var(--radius-pill)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-4 py-2 text-sm text-[var(--color-body)]">
                {total > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      className="cursor-pointer rounded-[var(--radius-sm)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3 py-1.5 transition-colors hover:border-[var(--color-primary)]"
                    >
                      ← 이전
                    </button>
                    <span className="tabular-nums">
                      {(openIndex ?? 0) + 1} / {total}
                    </span>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      className="cursor-pointer rounded-[var(--radius-sm)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-3 py-1.5 transition-colors hover:border-[var(--color-primary)]"
                    >
                      다음 →
                    </button>
                  </>
                )}
                <a
                  href={current}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--color-primary)] hover:underline"
                >
                  원본 열기 ↗
                </a>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ProjectScreenshots;
