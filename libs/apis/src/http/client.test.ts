import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import client from './client';

/**
 * 조회수와 방문 집계는 방문자의 x-forwarded-for와 user-agent를 백엔드로
 * 실어 보내야 성립한다. 그 헤더가 기본 헤더를 덮어쓰거나 반대로 묻히면
 * 집계가 조용히 망가진다. 눈에 띄는 에러가 없어서 더 위험하다.
 */
describe('client 헤더 병합', () => {
  const fetchMock = vi.fn();

  const lastInit = () => fetchMock.mock.calls[0][1] as RequestInit;
  const lastHeaders = () => lastInit().headers as Record<string, string>;

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('호출부 헤더를 실어 보낸다', async () => {
    await client.post('/api/posts/1/views', undefined, undefined, {
      headers: { 'x-forwarded-for': '203.0.113.11', 'user-agent': 'A/1.0' },
    });

    expect(lastHeaders()['x-forwarded-for']).toBe('203.0.113.11');
    expect(lastHeaders()['user-agent']).toBe('A/1.0');
  });

  it('헤더를 넘겨도 Content-Type이 남는다', async () => {
    await client.post('/api/posts/1/views', undefined, undefined, {
      headers: { 'user-agent': 'A/1.0' },
    });

    expect(lastHeaders()['Content-Type']).toBe('application/json');
  });

  it('헤더를 넘기지 않으면 기본 헤더만 간다', async () => {
    await client.post('/api/posts', { title: 'x' });

    expect(lastHeaders()).toEqual({ 'Content-Type': 'application/json' });
  });

  it('호출부가 Content-Type을 지정하면 그쪽이 이긴다', async () => {
    await client.post('/api/x', {}, undefined, {
      headers: { 'Content-Type': 'text/plain' },
    });

    expect(lastHeaders()['Content-Type']).toBe('text/plain');
  });

  it('options의 next 같은 다른 설정도 함께 간다', async () => {
    await client.get('/api/posts', undefined, { next: { tags: ['posts'], revalidate: 60 } });

    expect((lastInit() as { next?: unknown }).next).toEqual({ tags: ['posts'], revalidate: 60 });
    expect(lastHeaders()['Content-Type']).toBe('application/json');
  });

  it('options가 method나 body를 덮어쓰지 못한다', async () => {
    await client.post('/api/x', { a: 1 }, undefined, {
      cache: 'no-store',
    });

    expect(lastInit().method).toBe('POST');
    expect(lastInit().body).toBe(JSON.stringify({ a: 1 }));
    expect(lastInit().cache).toBe('no-store');
  });

  it('멀티파트에는 Content-Type을 붙이지 않는다', async () => {
    await client.postFormdata('/api/files/upload', new FormData(), undefined, {
      headers: { 'user-agent': 'A/1.0' },
    });

    // boundary는 fetch가 만든다. 여기서 지정하면 서버가 본문 경계를 못 찾는다.
    expect(lastHeaders()['Content-Type']).toBeUndefined();
    expect(lastHeaders()['user-agent']).toBe('A/1.0');
  });
});
