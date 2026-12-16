import { API_BASE_URL } from './env';

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

const ENABLE_FETCH_LOG =
  process.env.API_FETCH_LOG === 'true' ||
  (process.env.NODE_ENV !== 'production' && process.env.API_FETCH_LOG !== 'false');

type FetchOptions = Omit<RequestInit, 'method' | 'body'> & {
  next?: { tags?: string[]; revalidate?: number };
};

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
    method: 'GET',
    headers: DEFAULT_HEADERS,
    ...options,
  });
};

const post = <T>(url: string, body?: JsonBody, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('POST', requestUrl, {
    method: 'POST',
    headers: DEFAULT_HEADERS,
    body: JSON.stringify(body ?? {}),
    ...options,
  });
};

const put = <T>(url: string, body?: JsonBody, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('PUT', requestUrl, {
    method: 'PUT',
    headers: DEFAULT_HEADERS,
    body: JSON.stringify(body ?? {}),
    ...options,
  });
};

const patch = <T>(url: string, body?: JsonBody, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('PATCH', requestUrl, {
    method: 'PATCH',
    headers: DEFAULT_HEADERS,
    body: JSON.stringify(body ?? {}),
    ...options,
  });
};

const del = <T>(url: string, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('DELETE', requestUrl, {
    method: 'DELETE',
    headers: DEFAULT_HEADERS,
    ...options,
  });
};

const postFormdata = <T>(url: string, body?: FormData, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('POST', requestUrl, {
    method: 'POST',
    body,
    ...options,
  });
};

const patchFormdata = <T>(url: string, body?: FormData, params?: QueryParams, options?: FetchOptions): Promise<T> => {
  const requestUrl = `${API_BASE_URL}${url}${buildQuery(params)}`;
  return request<T>('PATCH', requestUrl, {
    method: 'PATCH',
    body,
    ...options,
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
