'use client';

import Link from 'next/link';
import { PostData } from 'apis';
import CommentIcon from '@/app/_components/icon/CommentIcon';
import ViewIcon from '@/app/_components/icon/ViewIcon';
import { useNavigationLoading } from '@/app/_components/navigation/NavigationLoadingProvider';
import { formatPostDate } from '@/app/(main)/posts/_components/Timeline/groupPostsByMonth';

const TimelineItem = ({ id, title, menu, createdAt, viewCount, comments }: PostData) => {
  const { startNavigation } = useNavigationLoading();

  return (
    <article className="group relative border-b border-[var(--color-hairline-soft)] py-3 last:border-b-0">
      {/* 레일 위의 점. 제목이 두 줄이어도 항목 가운데를 지킨다. */}
      <span
        aria-hidden
        className="absolute -left-[17.5px] top-1/2 size-[7px] -translate-y-1/2 rounded-full bg-[var(--color-hairline)] transition-colors group-hover:bg-[var(--color-primary)] md:-left-[20px] lg:-left-[24px]"
      />
      <Link
        href={`/posts/${id}`}
        prefetch={false}
        onClick={() => startNavigation()}
        className="absolute inset-0 rounded-[var(--radius-sm)]"
        aria-label={title}
      />
      <div className="pointer-events-none flex flex-col gap-2">
        <h3 className="text-[0.95rem] font-bold leading-snug text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-primary-soft)]">
          {title}
        </h3>
        <div className="flex flex-col items-start gap-1.5 text-xs text-[var(--muted-foreground)] sm:flex-row sm:items-center sm:gap-2.5">
          <span className="rounded-[var(--radius-sm)] bg-[var(--color-surface-soft)] px-2 py-0.5 text-[0.7rem] text-[var(--color-primary-soft)]">
            {menu.name}
          </span>
          <span className="flex items-center gap-2.5 tabular-nums">
            <span>{formatPostDate(createdAt)}</span>
            <span className="flex items-center gap-1">
              <ViewIcon color={'var(--muted-foreground)'} />
              {viewCount}
            </span>
            <span className="flex items-center gap-1">
              <CommentIcon color={'var(--muted-foreground)'} />
              {comments?.length ?? 0}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
};

export default TimelineItem;
