import { API_BASE_URL } from './env';

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

const ENABLE_FETCH_LOG =
  process.env.API_FETCH_LOG === 'true' ||
  (process.env.NODE_ENV !== 'production' && process.env.API_FETCH_LOG !== 'false');

// headers를 Record로 좁힌다. HeadersInit은 Headers 객체나 배열도 받는데,
// 그러면 아래 mergeHeaders에서 스프레드가 조용히 빈 객체가 된다.
type FetchOptions = Omit<RequestInit, 'method' | 'body' | 'headers'> & {
  headers?: Record<string, string>;
  next?: { tags?: string[]; revalidate?: number };
};

/**
 * 호출부가 준 헤더를 기본 헤더 위에 얹는다.
 *
 * 예전에는 init 객체에서 `...options`가 headers 뒤에 와서, 헤더를 하나라도
 * 넘기면 Content-Type이 통째로 사라졌다. 서버가 본문을 JSON으로 읽지 못한다.
 */
const mergeHeaders = (base: Record<string, string>, extra?: Record<string, string>) => ({
  ...base,
  ...extra,
});

// buildQuery가 값마다 String()을 씌우고 null/undefined는 건너뛴다.
// 그래서 쿼리로 올 수 있는 값은 원시 타입뿐이다.
type QueryParams = Record<string, string | number | boolean | null | undefined>;

// 본문은 JSON.stringify로 직렬화된다. 호출부가 넘기는 DTO 모양을 여기서
// 좁힐 이유가 없고, 제네릭 T가 응답 타입을 이미 책임진다.
type JsonBody = unknown;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly url: string,
    message?: string,
  ) {
    super(message ?? `API request failed: ${status} ${url}`);
    this.name = 'ApiError';
  }
}

const buildQuery = (params?: QueryParams) => {
  if (!params) return '';

  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    searchParams.append(key, String(value));
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
};

const logFetch = (method: string, url: string, startedAt: number, status?: number) => {
  if (!ENABLE_FETCH_LOG) return;
  const durationMs = Date.now() - startedAt;
  const statusText = typeof status === 'number' ? ` ${status}` : '';
  console.log(`[api] ${method} ${url}${statusText} (${durationMs}ms)`);
};

const request = async <T>(method: string, requestUrl: string, init: RequestInit): Promise<T> => {
  const startedAt = Date.now();
  const res = await fetch(requestUrl, init);
  logFetch(method, requestUrl, startedAt, res.status);

  if (!res.ok) {
    throw new ApiError(res.status, requestUrl);
  }

  return res.json();
};

const get = <T>(url: string, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('GET', requestUrl, {
    ...options,
    method: 'GET',
    headers: mergeHeaders(DEFAULT_HEADERS, options?.headers),
  });
};

const post = <T>(url: string, body?: JsonBody, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('POST', requestUrl, {
    ...options,
    method: 'POST',
    headers: mergeHeaders(DEFAULT_HEADERS, options?.headers),
    body: JSON.stringify(body ?? {}),
  });
};

const put = <T>(url: string, body?: JsonBody, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('PUT', requestUrl, {
    ...options,
    method: 'PUT',
    headers: mergeHeaders(DEFAULT_HEADERS, options?.headers),
    body: JSON.stringify(body ?? {}),
  });
};

const patch = <T>(url: string, body?: JsonBody, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('PATCH', requestUrl, {
    ...options,
    method: 'PATCH',
    headers: mergeHeaders(DEFAULT_HEADERS, options?.headers),
    body: JSON.stringify(body ?? {}),
  });
};

const del = <T>(url: string, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('DELETE', requestUrl, {
    ...options,
    method: 'DELETE',
    headers: mergeHeaders(DEFAULT_HEADERS, options?.headers),
  });
};

// 멀티파트는 Content-Type을 직접 넣지 않는다. fetch가 boundary까지 붙여서
// 만들어 주는데, 여기서 덮으면 서버가 본문 경계를 찾지 못한다.
const postFormdata = <T>(url: string, body?: FormData, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('POST', requestUrl, {
    ...options,
    method: 'POST',
    headers: mergeHeaders({}, options?.headers),
    body,
  });
};

const patchFormdata = <T>(url: string, body?: FormData, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('PATCH', requestUrl, {
    ...options,
    method: 'PATCH',
    headers: mergeHeaders({}, options?.headers),
    body,
  });
};

const client = {
  get,
  post,
  put,
  patch,
  del,
  postFormdata,
  patchFormdata,
};

export default client;
