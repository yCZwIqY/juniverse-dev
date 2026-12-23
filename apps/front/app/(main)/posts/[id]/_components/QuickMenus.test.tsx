import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import QuickMenus from './QuickMenus';

/**
 * QuickMenus가 지는 계약은 두 가지다. 본문의 제목을 문서 순서대로 한 줄씩
 * 보여주는 것과, 한 줄을 누르면 본문의 그 제목으로 스크롤하는 것.
 *
 * 구조를 바꾸기 전에 지금 동작을 그대로 적어 둔다. 마지막 케이스는 통과하는
 * 결함이다. 목차는 본문 HTML 문자열을 따로 파싱해 만들고, 스크롤할 때는
 * 제목 글자로 본문을 되찾는다. 출처가 둘이라 같은 제목이 두 번 나오면
 * 둘을 구분하지 못한다.
 */

/** 실제 페이지에서 EditorViewer가 같은 HTML을 이 컨테이너 안에 그린다. */
const mountViewer = (content: string) => {
  const viewer = document.createElement('div');
  viewer.setAttribute('data-editor-viewer', '');
  viewer.innerHTML = content;
  document.body.appendChild(viewer);
  return viewer;
};

/** 어떤 제목으로 스크롤했는지만 본다. */
let scrolledTo: Element[] = [];

beforeEach(() => {
  scrolledTo = [];
  // jsdom에는 둘 다 없다. 없으면 컴포넌트가 마운트에서 죽는다.
  Element.prototype.scrollIntoView = vi.fn(function (this: Element) {
    scrolledTo.push(this);
  });
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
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

    expect(scrolledTo).toEqual([viewer.querySelector('h2')]);
  });

  it('같은 제목이 두 번 나오면 둘 다 첫 번째 제목으로 스크롤한다 (현재 결함)', async () => {
    const content = '<h2>정리</h2><p>본문</p><h2>정리</h2>';
    const viewer = mountViewer(content);
    const [first] = Array.from(viewer.querySelectorAll('h2'));

    render(<QuickMenus content={content} />);
    const [, second] = screen.getAllByRole('button');
    await userEvent.click(second);

    expect(scrolledTo).toEqual([first]);
  });
});
