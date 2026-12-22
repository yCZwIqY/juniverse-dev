import type { BaseResponse, PageResponse } from './common';
import type { MenuData } from './menus';

export interface CommentData {
  id: number;
  content: string;
  authorName: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostData {
  id: number;
  title: string;
  subtitle: string;
  content: string;
  menuId: number;
  menu: MenuData;
  tags: string[];
  comments: CommentData[];
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  status: 'PUBLISH' | 'DRAFT';
}

export type PostsResponse = PageResponse<PostData>;
export type PostResponse = BaseResponse<
  PostData & {
    next: Partial<PostData>;
    prev: Partial<PostData>;
  }
>;
export type RecentPostResponse = BaseResponse<PostData[]>;

/** 사이트맵은 주소와 수정일만 쓴다. 본문을 받을 이유가 없다. */
export interface SitemapPostData {
  id: number;
  updatedAt: string;
}
export type SitemapPostsResponse = BaseResponse<SitemapPostData[]>;

export type PostFormData = {
  title: string;
  subtitle: string;
  content: string;
  menuId: number;
  tags: string[];
  status: 'PUBLISH' | 'DRAFT';
};

export type CreateCommentRequest = {
  content: string;
  authorId: string;
  authorName: string;
};
