import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Pagination from './Pagination';

const push = vi.fn();
let searchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => '/posts',
  useSearchParams: () => searchParams,
}));

/**
 * apps/front에 거의 같은 래퍼가 하나 더 있다. 차이는 둘뿐이다.
 * front는 useUpdateSearchParams 훅을 쓰고 네비게이션 로딩을 켜지만,
 * admin은 쿼리 조립을 인라인으로 하고 로딩을 켜지 않는다.
 *
 * 둘을 합칠 때 admin 쪽 동작이 달라지면 여기서 깨져야 한다.
 */
describe('admin Pagination', () => {
  beforeEach(() => {
    push.mockClear();
    searchParams = new URLSearchParams();
  });

  it('total과 limit으로 전체 페이지 수를 올림 계산한다', () => {
    render(<Pagination page={1} total={95} limit={10} />);

    expect(screen.getByRole('button', { name: '10' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '11' })).toBeNull();
  });

  it('페이지를 고르면 page 쿼리를 바꿔 이동한다', async () => {
    render(<Pagination page={1} total={100} limit={10} />);

    await userEvent.click(screen.getByRole('button', { name: '2' }));

    expect(push).toHaveBeenCalledWith('/posts?page=2');
  });

  it('기존 쿼리는 보존하고 page만 바꾼다', async () => {
    searchParams = new URLSearchParams('status=DRAFT');
    render(<Pagination page={1} total={100} limit={10} />);

    await userEvent.click(screen.getByRole('button', { name: '2' }));

    expect(push).toHaveBeenCalledWith('/posts?status=DRAFT&page=2');
  });

  it('현재 페이지를 다시 눌러도 이동한다. front 래퍼와 다른 점이다', async () => {
    render(<Pagination page={2} total={100} limit={10} />);

    await userEvent.click(screen.getByRole('button', { name: '2' }));

    expect(push).toHaveBeenCalledWith('/posts?page=2');
  });

  it('페이지가 하나뿐이면 아무것도 그리지 않는다', () => {
    const { container } = render(<Pagination page={1} total={7} limit={10} />);

    expect(container.innerHTML).toBe('');
  });
});
