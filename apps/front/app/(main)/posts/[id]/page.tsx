import { getPost } from 'apis/server';
import { increaseView, visitorHeaders } from 'apis/views';
import PostTitle from '@/app/(main)/posts/[id]/_components/PostTitle';
import PostButtons from '@/app/(main)/posts/[id]/_components/PostButtons';
import { Metadata } from 'next';
import { after } from 'next/server';
import Script from 'next/script';
import EditorViewer from '@/app/(main)/_components/EditorViewer';
import PostComments from '@/app/(main)/posts/[id]/_components/PostComments';
import QuickMenus from '@/app/(main)/posts/[id]/_components/QuickMenus';
import PostNavigator from '@/app/(main)/posts/[id]/_components/PostNavigator';

export const revalidate = 300;

interface PostDetailPageProps {
  params: Promise<{ id: number }>;
}

export async function generateMetadata({ params }: PostDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await getPost(id);

  return {
    title: post?.data?.title,
    description: post?.data.subtitle,
    keywords: post?.data.tags,
  };
}

const PostDetailPage = async ({ params }: PostDetailPageProps) => {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) return <div className={'border border-border rounded-lg p-4 bg-card mt-5'}>존재하지 않는 포스트입니다.</div>;

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminCommentIds = adminEmail
    ? post.data.comments
        .filter((comment) => comment.authorId.trim().toLowerCase() === adminEmail)
        .map((comment) => comment.id)
    : [];

  // 방문자 식별 헤더는 after() 바깥에서 읽어야 한다. Next가 콜백 안의
  // headers() 호출을 막는다. 값만 받아 콜백으로 넘긴다.
  const visitor = await visitorHeaders();
  after(() => increaseView(id, visitor));

  return (
    <div>
      <Script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2956934323325702"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      <div className={'glass-card mt-4 overflow-hidden'}>
        <div className="p-4 md:p-6 border-b border-[var(--color-hairline)]">
          <PostTitle post={post.data} />
          <PostButtons title={post.data.title} subtitle={post.data.subtitle} />
        </div>
        <EditorViewer content={post.data.content} className="px-4 md:px-6 py-5 md:py-6" />
      </div>
      <PostNavigator next={post.data.next} prev={post.data.prev}/>
      <div className={'border border-border rounded-lg p-4 md:p-6 bg-card mt-4'}>
        <PostComments comments={post.data.comments} adminCommentIds={adminCommentIds} />
      </div>
      <QuickMenus content={post.data.content ?? ''} />
    </div>
  );
};

export default PostDetailPage;
