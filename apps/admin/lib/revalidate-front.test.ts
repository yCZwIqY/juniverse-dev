import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { revalidateFront } from './revalidate-front';

/**
 * admin 뮤테이션은 끝나고 front의 캐시를 비우라고 알린다. 이 호출은
 * 실패해도 뮤테이션을 깨뜨리면 안 된다. front가 내려가 있다고 해서
 * 글 저장이 실패하면 안 되기 때문이다. 그 계약을 고정한다.
 */
describe('revalidateFront', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubEnv('FRONT_URL', 'https://front.test');
    vi.stubEnv('REVALIDATION_TOKEN', 'secret');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('front의 revalidate 엔드포인트에 태그를 보낸다', async () => {
    await revalidateFront(['posts', 'recent-posts']);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://front.test/api/revalidate');
    expect(init.method).toBe('POST');
    expect(init.body).toBe(JSON.stringify({ tags: ['posts', 'recent-posts'] }));
  });

  it('토큰을 헤더로 실어 보낸다', async () => {
    await revalidateFront(['posts']);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>)['x-revalidate-token']).toBe('secret');
  });

  it('캐시를 타지 않는다', async () => {
    await revalidateFront(['posts']);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.cache).toBe('no-store');
  });

  it('FRONT_URL이 없으면 호출하지 않는다', async () => {
    vi.stubEnv('FRONT_URL', '');

    await revalidateFront(['posts']);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('토큰이 없으면 호출하지 않는다', async () => {
    vi.stubEnv('REVALIDATION_TOKEN', '');

    await revalidateFront(['posts']);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('front가 내려가 있어도 던지지 않는다', async () => {
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(revalidateFront(['posts'])).resolves.toBeUndefined();
  });
});
