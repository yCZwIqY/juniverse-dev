import Image from 'next/image';
import { forwardRef } from 'react';

interface ProjectScreenshotItemProps {
  imageUrl: string;
  alt: string;
  onOpen: () => void;
}

/**
 * 카드 비율을 16:10으로 고정한다.
 *
 * 스크린샷 비율이 0.58에서 1.6까지 섞여 있다. 전체 페이지 캡처는
 * 1425x2450처럼 세로로 길다. 높이를 내용에 맡기면 그런 장이 들어간 행이
 * 통째로 늘어나고 옆 칸에 빈 공간이 남는다. 잘린 부분은 모달에서 원본으로 본다.
 *
 * ref를 밖으로 넘기는 이유는 모달을 닫을 때 이 버튼으로 포커스를 되돌리기
 * 위해서다.
 */
const ProjectScreenshotItem = forwardRef<HTMLButtonElement, ProjectScreenshotItemProps>(
  ({ imageUrl, alt, onOpen }, ref) => (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      aria-label={`${alt} 크게 보기`}
      className="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] transition-colors duration-150 hover:border-[var(--color-primary)]"
    >
      <Image
        src={imageUrl}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 520px"
        className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </button>
  ),
);

ProjectScreenshotItem.displayName = 'ProjectScreenshotItem';

export default ProjectScreenshotItem;
