import Link from 'next/link';
import { getMenu } from 'apis/server';
import { describeFilter, PostFilter } from '@/app/(main)/posts/_components/postFilter';

interface ListTopProps extends PostFilter {
  category: number;
}

const PostTop = async ({ search, tag, category }: ListTopProps) => {
  const menu = category ? await getMenu(Number(category)) : null;
  const filterLine = describeFilter({ search, tag });

  // 필터만 벗고 보던 카테고리는 남긴다. 페이지 번호는 넘기지 않아서 1로 돌아간다.
  const clearHref = category ? `/posts?category=${category}` : '/posts';

  return (
    <section className="color-block-section reveal">
      <div className="eyebrow mb-1">{category ? 'Category' : 'All Posts'}</div>
      <h1 className="text-2xl font-bold text-[var(--color-ink)]">
        {category ? (menu?.data.name ?? '카테고리') : '전체글 보기'}
      </h1>
      {filterLine && (
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-sm text-[var(--muted-foreground)]">{filterLine}</p>
          <Link
            href={clearHref}
            className="text-sm text-[var(--color-primary)] underline underline-offset-4 hover:no-underline"
          >
            필터 해제
          </Link>
        </div>
      )}
    </section>
  );
};

export default PostTop;
