'use server';

import client from '../../http/client';
import { visitorHeaders } from '../views';

export const trackVisit = async () => {
  try {
    // 이 액션은 브라우저가 RPC로 직접 부른다. 그래서 여기서 읽는 헤더는
    // 방문자 본인의 것이고, after() 제약도 걸리지 않는다.
    await client.post('/api/traffic/visit', undefined, undefined, {
      headers: await visitorHeaders(),
    });
  } catch (error) {
    console.error('[apis] trackVisit failed', error);
  }
};
