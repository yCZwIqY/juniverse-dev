import { describe, expect, it } from 'vitest';

import { readHeadings, resolveActiveIndex } from './quickMenuHeadings';

const viewer = (html: string) => {
  const el = document.createElement('div');
  el.innerHTML = html;
  return el;
};

describe('readHeadings', () => {
  it('제목을 문서 순서대로 읽고 레벨을 숫자로 돌려준다', () => {
    const container = viewer('<h2>설치</h2><p>본문</p><h3>윈도우</h3><h1>시작</h1>');

    expect(readHeadings(container).map(({ level, text }) => [level, text])).toEqual([
      [2, '설치'],
      [3, '윈도우'],
      [1, '시작'],
    ]);
  });

  it('제목 엘리먼트를 그대로 들고 있어서 글자가 같아도 서로 다르다', () => {
    const container = viewer('<h2>정리</h2><h2>정리</h2>');
    const [first, second] = Array.from(container.querySelectorAll('h2'));

    const headings = readHeadings(container);

    expect(headings[0].element).toBe(first);
    expect(headings[1].element).toBe(second);
  });

  it('글자가 빈 제목은 목차에 올리지 않는다', () => {
    const container = viewer('<h2>설치</h2><h2>   </h2><h2></h2>');

    expect(readHeadings(container).map(({ text }) => text)).toEqual(['설치']);
  });

  it('제목이 없으면 빈 목록이다', () => {
    expect(readHeadings(viewer('<p>본문만 있다</p>'))).toEqual([]);
  });
});

describe('resolveActiveIndex', () => {
  it('기준선 위로 올라간 제목 중 마지막 것을 고른다', () => {
    expect(resolveActiveIndex([-500, -200, 300, 900], 96)).toBe(1);
  });

  it('기준선에 정확히 닿은 제목도 활성이다', () => {
    // 목차를 눌렀을 때 제목이 멈추는 자리다. 여기가 활성이 아니면 누른 줄과
    // 켜지는 줄이 어긋난다.
    expect(resolveActiveIndex([-500, 96, 900], 96)).toBe(1);
  });

  it('제목 사이가 한 화면보다 길어도 답이 있다', () => {
    expect(resolveActiveIndex([-4000, 5000], 96)).toBe(0);
  });

  it('첫 제목에 닿기 전이면 아무것도 고르지 않는다', () => {
    expect(resolveActiveIndex([400, 900], 96)).toBe(-1);
  });

  it('제목이 없으면 아무것도 고르지 않는다', () => {
    expect(resolveActiveIndex([], 96)).toBe(-1);
  });
});
