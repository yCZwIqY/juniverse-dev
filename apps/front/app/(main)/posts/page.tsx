import { Metadata } from 'next';
import PostTop from '@/app/(main)/posts/_components/PostTop';
import CategoryChips from '@/app/(main)/posts/_components/CategoryChips';
import TimelineList from '@/app/(main)/posts/_components/Timeline/TimelineList';
import Pagination from '@/app/_components/pagination/Pagination';
import { getMenuList, getPosts } from 'apis/server';

export const metadata: Metadata = { title: 'Posts' };

export const revalidate = 60;

const PAGE_SIZE = 10;

interface ListPageProps {
  searchParams: Promise<{
    /** 키워드. 헤더 검색창이 넣는다. */
    search: string;
    /** 태그. 글 상세의 태그 칩이 넣는다. */
    tag: string;
    category: number;
    page: number;
  }>;
}

const PostListPage = async ({ searchParams }: ListPageProps) => {
  const { search, tag, category, page } = await searchParams;
  const [posts, menus] = await Promise.all([
    getPosts({ page: page ?? 1, limit: PAGE_SIZE, menuId: category ?? 0, q: search ?? '', tag: tag ?? '' }),
    getMenuList('tree'),
  ]);

  const items = posts?.items ?? [];
  const total = posts?.total ?? 0;

  return (
    <div className={'py-4 flex flex-col gap-4 relative'}>
      <PostTop search={search} tag={tag} category={category} />

      <CategoryChips menus={menus?.data ?? []} selected={Number(category ?? 0)} />

      <span className="text-sm text-[var(--muted-foreground)]">총 {total}개</span>

      <TimelineList posts={items} search={search} tag={tag} />

      {total > PAGE_SIZE && (
        <div className="flex justify-center pt-2">
          <Pagination page={posts?.page ?? 1} total={total} limit={PAGE_SIZE} />
        </div>
      )}
    </div>
  );
};

export default PostListPage;
