import 'server-only';
import client from '../../http/client';
import type { PostResponse, PostsResponse, RecentPostResponse } from 'shared-types';

export interface GetPostsParams {
  page?: number;
  limit?: number;
  menuId?: number;
  /** 키워드. 제목과 본문만 본다. */
  q?: string;
  /** 태그. 정확히 일치하는 것만 찾는다. */
  tag?: string;
  showAll?: boolean;
}

/**
 * 빈 값은 아예 빼서 보낸다. 백엔드가 어차피 무시하고, 캐시 키가
 * `q=&tag=` 같은 꼬리로 갈라지지 않는다.
 */
const toQueryString = ({ page = 1, limit = 10, menuId = 0, q = '', tag = '', showAll = false }: GetPostsParams) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (menuId) params.set('menuId', String(menuId));
  if (q.trim()) params.set('q', q.trim());
  if (tag.trim()) params.set('tag', tag.trim());
  if (showAll) params.set('showAll', 'true');
  return params.toString();
};

export const getPosts = async (params: GetPostsParams = {}) => {
  try {
    const { data } = await client.get<PostsResponse>(
      `/api/posts?${toQueryString(params)}`,
      {},
      // /posts is a dynamic route, so this fetch TTL is the only thing deciding how stale
      // the view counts it renders can get. 60s bounds the gap against the post detail page,
      // which refreshes on every view.
      { next: { tags: ['posts'], revalidate: 60 } },
    );
    return data;
  } catch (error) {
    console.error('[apis] getPosts failed', error);
  }
};

export const getRecentPosts = async () => {
  try {
    const { data } = await client.get<RecentPostResponse>(
      `/api/posts/recent`,
      {},
      { next: { tags: ['recent-posts'], revalidate: 300 } },
    );
    return data;
  } catch (error) {
    console.error('[apis] getRecentPosts failed', error);
  }
};

export const getPost = async (id: string | number) => {
  try {
    return await client.get<PostResponse>(
      `/api/posts/${id}`,
      {},
      { next: { revalidate: 300, tags: [`post:${id ?? 0}`] } },
    );
  } catch (error) {
    console.error('[apis] getPost failed', error);
  }
};
