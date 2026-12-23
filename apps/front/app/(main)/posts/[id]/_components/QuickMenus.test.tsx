import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import QuickMenus from './QuickMenus';

/**
 * QuickMenus가 지는 계약은 두 가지다. 본문의 제목을 문서 순서대로 한 줄씩
 * 보여주는 것과, 한 줄을 누르면 본문의 그 제목으로 스크롤하는 것.
 *
 * 같은 제목이 두 번 나오는 케이스가 이 계약의 날이다. 예전에는 목록을 본문
 * HTML 문자열에서 따로 만들고 스크롤 대상은 제목 글자로 되찾아서, 둘을
 * 구분하지 못하고 둘 다 첫 번째로 갔다.
 */

/**
 * 실제 페이지에서 EditorViewer가 같은 HTML을 이 컨테이너 안에 그린다.
 *
 * jsdom은 레이아웃을 하지 않아 모든 사각형이 0이다. 제목마다 다른 top을 줘야
 * 어디로 스크롤했는지, 어느 줄이 켜져야 하는지 구분할 수 있다. tops를 주면
 * 그 값을, 안 주면 모두 기준선 아래에 두는 값을 쓴다.
 */
const mountViewer = (content: string, tops?: number[]) => {
  const viewer = document.createElement('div');
  viewer.setAttribute('data-editor-viewer', '');
  viewer.innerHTML = content;
  document.body.appendChild(viewer);

  viewer.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((el, index) => {
    const top = tops?.[index] ?? 100 * (index + 1);
    el.getBoundingClientRect = () => ({ top }) as DOMRect;
  });
  return viewer;
};

/** 마지막으로 스크롤한 자리에 있는 제목. 스크롤 API 자체는 계약이 아니다. */
const scrolledHeading = (viewer: HTMLElement) => {
  const calls = vi.mocked(window.scrollTo).mock.calls;
  if (!calls.length) return null;
  const { top } = calls[calls.length - 1][0] as ScrollToOptions;
  return (
    Array.from(viewer.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6')).find(
      (el) => el.getBoundingClientRect().top - 96 === top,
    ) ?? null
  );
};

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn());
  // jsdom에 matchMedia가 없다. 없으면 클릭에서 죽는다.
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
});

afterEach(() => {
  document.querySelectorAll('[data-editor-viewer]').forEach((el) => el.remove());
  vi.unstubAllGlobals();
});

describe('QuickMenus', () => {
  it('본문의 제목을 문서 순서대로 한 줄씩 보여준다', () => {
    const content = '<h1>시작하기</h1><h2>설치</h2><h3>윈도우</h3><h2>정리</h2>';
    mountViewer(content);

    render(<QuickMenus content={content} />);

    const items = screen.getAllByRole('button').map((el) => el.textContent);
    expect(items).toEqual(['시작하기', '설치', '윈도우', '정리']);
  });

  it('한 줄을 누르면 본문의 그 제목으로 스크롤한다', async () => {
    const content = '<h1>시작하기</h1><h2>설치</h2>';
    const viewer = mountViewer(content);

    render(<QuickMenus content={content} />);
    await userEvent.click(screen.getByRole('button', { name: '설치' }));

    expect(scrolledHeading(viewer)).toBe(viewer.querySelector('h2'));
  });

  it('같은 제목이 두 번 나와도 누른 줄의 제목으로 간다', async () => {
    const content = '<h2>정리</h2><p>본문</p><h2>정리</h2>';
    const viewer = mountViewer(content);
    const [, second] = Array.from(viewer.querySelectorAll('h2'));

    render(<QuickMenus content={content} />);
    await userEvent.click(screen.getAllByRole('button')[1]);

    expect(scrolledHeading(viewer)).toBe(second);
  });

  it('제목이 기준선에 멈춰서 누른 줄이 곧바로 활성이 된다', async () => {
    const content = '<h2>설치</h2>';
    const viewer = mountViewer(content);

    render(<QuickMenus content={content} />);
    await userEvent.click(screen.getByRole('button', { name: '설치' }));

    const { top } = vi.mocked(window.scrollTo).mock.calls[0][0] as ScrollToOptions;
    expect(viewer.querySelector('h2')!.getBoundingClientRect().top - top!).toBe(96);
  });

  it('기준선을 지난 마지막 제목만 활성으로 표시한다', () => {
    const content = '<h2>설치</h2><h2>설정</h2><h2>정리</h2>';
    mountViewer(content, [-200, 40, 500]);

    render(<QuickMenus content={content} />);

    const current = screen
      .getAllByRole('button')
      .filter((el) => el.getAttribute('aria-current') === 'true')
      .map((el) => el.textContent);
    expect(current).toEqual(['설정']);
  });

  it('본문에 제목이 없으면 빈 상자를 띄우지 않는다', () => {
    const content = '<p>본문만 있다</p>';
    mountViewer(content);

    const { container } = render(<QuickMenus content={content} />);

    expect(container.firstChild).toBeNull();
  });
});
