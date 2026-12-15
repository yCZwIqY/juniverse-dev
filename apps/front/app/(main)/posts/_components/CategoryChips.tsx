'use client';

import { MenuData } from 'apis';
import { useRouter, useSearchParams } from 'next/navigation';
import { useNavigationLoading } from '@/app/_components/navigation/NavigationLoadingProvider';

interface CategoryChipsProps {
  menus: MenuData[];
  selected: number;
}

const ALL = 0;

/**
 * 카테고리를 두 줄의 칩으로 보여준다. 첫 줄은 최상위, 둘째 줄은 선택된 최상위의 하위 메뉴다.
 * 백엔드가 하위 메뉴 글까지 함께 돌려주므로 상위만 눌러도 그 아래 글이 모두 나온다.
 */
const CategoryChips = ({ menus, selected }: CategoryChipsProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { startNavigation } = useNavigationLoading();

  const parentOfSelected = menus.find((menu) => menu.children?.some((child) => child.id === selected));
  const activeRoot = parentOfSelected ?? menus.find((menu) => menu.id === selected);
  const children = activeRoot?.children ?? [];

  const go = (id: number) => {
    if (id === selected) return;

    const params = new URLSearchParams(searchParams.toString());
    if (id === ALL) params.delete('category');
    else params.set('category', String(id));
    // 카테고리를 바꾸면 보던 페이지 번호는 의미가 없다.
    params.set('page', '1');

    startNavigation();
    router.push(`/posts?${params}`);
  };

  const chipClass = (active: boolean) =>
    [
      'shrink-0 rounded-[var(--radius-pill)] border px-3 py-1.5 text-sm transition-colors',
      'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-primary)]',
      active
        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] font-bold text-[var(--color-on-primary)]'
        : 'border-[var(--color-hairline)] text-[var(--color-body)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]',
    ].join(' ');

  // 모바일에서는 가로 스크롤 한 줄, 넓은 화면에서는 줄바꿈.
  const rowClass =
    '-mx-5 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:px-0';

  return (
    <nav aria-label="카테고리" className="flex flex-col gap-2">
      <div className={rowClass}>
        <button type="button" onClick={() => go(ALL)} className={chipClass(selected === ALL)}>
          전체
        </button>
        {menus.map((menu) => (
          <button
            key={menu.id}
            type="button"
            onClick={() => go(menu.id)}
            className={chipClass(activeRoot?.id === menu.id)}
          >
            {menu.name}
          </button>
        ))}
      </div>

      {children.length > 0 && (
        <div className={rowClass}>
          <button
            type="button"
            onClick={() => go(activeRoot!.id)}
            className={chipClass(selected === activeRoot!.id)}
          >
            {activeRoot!.name} 전체
          </button>
          {children.map((child) => (
            <button key={child.id} type="button" onClick={() => go(child.id)} className={chipClass(selected === child.id)}>
              {child.name}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
};

export default CategoryChips;
