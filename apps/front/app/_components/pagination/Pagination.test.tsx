import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Pagination from './Pagination';

const push = vi.fn();
const startNavigation = vi.fn();
let searchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => '/posts',
  useSearchParams: () => searchParams,
}));

vi.mock('@/app/_components/navigation/NavigationLoadingProvider', () => ({
  useNavigationLoading: () => ({ startNavigation }),
}));

/**
 * 이 컴포넌트가 지는 책임은 두 가지뿐이다. total/limit에서 전체 페이지 수를
 * 계산하는 것과, 페이지를 고르면 page 쿼리를 바꿔 이동하는 것. 나머지 렌더링은
 * libs/components의 Pagination 프리미티브가 한다.
 *
 * apps/admin에 거의 같은 래퍼가 하나 더 있다. 둘을 합칠 때 이 계약이
 * 달라지면 여기서 깨져야 한다.
 */
describe('front Pagination', () => {
  beforeEach(() => {
    push.mockClear();
    startNavigation.mockClear();
    searchParams = new URLSearchParams();
  });

  it('total과 limit으로 전체 페이지 수를 올림 계산한다', () => {
    render(<Pagination page={1} total={95} limit={10} />);

    // 95/10 => 10페이지. 7페이지를 넘으면 마지막 페이지가 생략부호 뒤에 붙는다.
    expect(screen.getByRole('button', { name: '10' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '11' })).toBeNull();
  });

  it('페이지를 고르면 page 쿼리를 바꿔 이동한다', async () => {
    render(<Pagination page={1} total={100} limit={10} />);

    await userEvent.click(screen.getByRole('button', { name: '2' }));

    expect(push).toHaveBeenCalledWith('/posts?page=2');
  });

  it('이동 전에 네비게이션 로딩을 켠다', async () => {
    render(<Pagination page={1} total={100} limit={10} />);

    await userEvent.click(screen.getByRole('button', { name: '2' }));

    expect(startNavigation).toHaveBeenCalled();
  });

  it('기존 쿼리는 보존하고 page만 바꾼다', async () => {
    searchParams = new URLSearchParams('menuId=3&q=next');
    render(<Pagination page={1} total={100} limit={10} />);

    await userEvent.click(screen.getByRole('button', { name: '2' }));

    expect(push).toHaveBeenCalledWith('/posts?menuId=3&q=next&page=2');
  });

  it('현재 페이지를 다시 누르면 이동하지 않는다', async () => {
    render(<Pagination page={2} total={100} limit={10} />);

    await userEvent.click(screen.getByRole('button', { name: '2' }));

    expect(push).not.toHaveBeenCalled();
  });

  it('페이지가 하나뿐이면 아무것도 그리지 않는다', () => {
    const { container } = render(<Pagination page={1} total={7} limit={10} />);

    expect(container.innerHTML).toBe('');
  });
});
