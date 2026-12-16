import 'server-only';
import { revalidateTag } from 'next/cache';
import { headers } from 'next/headers';

import client from '../http/client';

/** 백엔드가 방문자를 가려내는 데 쓰는 헤더. */
export type VisitorHeaders = Record<string, string>;

const FORWARDED = ['x-forwarded-for', 'x-real-ip', 'user-agent'] as const;

/**
 * 들어온 요청에서 방문자 식별 헤더만 추린다.
 *
 * after() 콜백 안에서는 쓸 수 없다. Next가 막는다. 콜백 바깥에서 먼저
 * 불러 값을 받아 두고, 그 값을 콜백에 넘겨야 한다.
 */
export const visitorHeaders = async (): Promise<VisitorHeaders> => {
  const incoming = await headers();
  const forward: VisitorHeaders = {};

  for (const name of FORWARDED) {
    const value = incoming.get(name);
    if (value) forward[name] = value;
  }

  return forward;
};

/**
 * 조회수를 1 올린다.
 *
 * 'use server'를 붙이지 않는다. 부르는 곳이 포스트 상세 서버 컴포넌트
 * 하나뿐이라 RPC로 열어둘 이유가 없고, 열어두면 방문자 헤더를 인자로
 * 받는 이 함수가 그대로 조회수 조작 창구가 된다.
 *
 * 백엔드는 요청의 IP와 User-Agent로 방문자를 가린다. 이 호출은 브라우저가
 * 아니라 Next 서버에서 나가므로, 헤더를 실어 보내지 않으면 모든 방문자가
 * 같은 한 명으로 묶여 하루에 한 번만 집계된다.
 */
export const increaseView = async (id: string | number, visitor: VisitorHeaders = {}) => {
  try {
    await client.post(`/api/posts/${id}/views`, undefined, undefined, { headers: visitor });
    revalidateTag(`post:${id}`);
  } catch (error) {
    console.error('[apis] increaseView failed', error);
  }
};
