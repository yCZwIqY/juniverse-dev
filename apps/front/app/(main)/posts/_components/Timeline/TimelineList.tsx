import { PostData } from 'apis';
import TimelineItem from '@/app/(main)/posts/_components/Timeline/TimelineItem';
import { groupPostsByMonth } from '@/app/(main)/posts/_components/Timeline/groupPostsByMonth';

interface TimelineListProps {
  posts: PostData[];
  search?: string;
}

const TimelineList = ({ posts, search }: TimelineListProps) => {
  if (posts.length === 0) {
    return (
      <p className="py-14 text-center text-sm text-[var(--muted-foreground)]">
        {search ? `"${search}" 검색 결과가 없습니다.` : '아직 글이 없습니다.'}
      </p>
    );
  }

  return (
    <div className="flex flex-col">
      {groupPostsByMonth(posts).map((group) => (
        <section
          key={group.key}
          className="md:grid md:grid-cols-[74px_1fr] md:gap-4 lg:grid-cols-[92px_1fr] lg:gap-5"
        >
          <h2 className="border-b border-[var(--color-hairline)] py-2 font-[family-name:var(--font-mono)] text-[0.78rem] text-[var(--muted-foreground)] md:sticky md:top-[88px] md:h-fit md:border-0 md:pt-[18px]">
            {group.label}
          </h2>
          <div className="border-l border-[var(--color-hairline)] pl-3.5 md:pl-4 lg:pl-5">
            {group.posts.map((post) => (
              <TimelineItem key={post.id} {...post} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default TimelineList;
