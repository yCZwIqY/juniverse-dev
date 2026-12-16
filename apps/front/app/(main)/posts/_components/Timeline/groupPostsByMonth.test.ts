import type { PostData } from 'apis';
import { describe, expect, it } from 'vitest';

import { formatPostDate, groupPostsByMonth } from './groupPostsByMonth';

/**
 * createdAt은 UTC로 내려오는데 화면은 한국 시간 기준으로 묶고 찍는다.
 * 이 둘을 같은 시간대로 계산하지 않으면 한국 시간 새벽에 쓴 글이
 * 11월 묶음 아래에 12월 1일로 표시된다. 그 계약을 고정한다.
 */
const post = (id: number, createdAt: string) => ({ id, createdAt }) as PostData;

describe('groupPostsByMonth', () => {
  it('UTC가 아니라 한국 시간 기준으로 월을 가른다', () => {
    // 2026-11-30T16:00Z == 2026-12-01 01:00 KST. UTC로 묶으면 11월이 된다.
    const groups = groupPostsByMonth([post(1, '2026-11-30T16:00:00Z')]);

    expect(groups).toHaveLength(1);
    expect(groups[0].key).toBe('2026-12');
  });

  it('같은 달 글은 한 묶음에 모은다', () => {
    const groups = groupPostsByMonth([
      post(1, '2026-12-20T00:00:00Z'),
      post(2, '2026-12-02T00:00:00Z'),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].posts.map((p) => p.id)).toEqual([1, 2]);
  });

  it('달이 바뀌는 지점에서만 새 묶음을 연다', () => {
    const groups = groupPostsByMonth([
      post(1, '2026-12-20T00:00:00Z'),
      post(2, '2026-11-05T00:00:00Z'),
      post(3, '2026-11-01T00:00:00Z'),
    ]);

    expect(groups.map((g) => g.key)).toEqual(['2026-12', '2026-11']);
    expect(groups[1].posts.map((p) => p.id)).toEqual([2, 3]);
  });

  it('받은 순서를 바꾸지 않는다. API가 정렬을 깨면 같은 달 머리글이 두 번 나온다', () => {
    const groups = groupPostsByMonth([
      post(1, '2026-12-20T00:00:00Z'),
      post(2, '2026-11-05T00:00:00Z'),
      post(3, '2026-12-01T00:00:00Z'),
    ]);

    expect(groups.map((g) => g.key)).toEqual(['2026-12', '2026-11', '2026-12']);
  });

  it('label은 화면에 찍는 2026.12 모양이다', () => {
    expect(groupPostsByMonth([post(1, '2026-12-20T00:00:00Z')])[0].label).toBe('2026.12');
  });

  it('빈 목록은 빈 배열이다', () => {
    expect(groupPostsByMonth([])).toEqual([]);
  });
});

describe('formatPostDate', () => {
  it('한국 시간 기준 2026.12.01 모양으로 찍는다', () => {
    expect(formatPostDate('2026-11-30T16:00:00Z')).toBe('2026.12.01');
  });

  it('자정 전후가 같은 날로 묶이지 않는다', () => {
    expect(formatPostDate('2026-11-30T14:59:00Z')).toBe('2026.11.30');
  });
});
