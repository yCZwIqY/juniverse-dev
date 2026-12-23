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

  it('그 글에서 가장 얕은 제목을 0칸으로 잡는다', () => {
    // h1 없이 h2부터 쓴 글을 h1 자리만큼 비워 두지 않는다.
    const container = viewer('<h2>가</h2><h3>나</h3><h4>다</h4><h2>라</h2>');

    expect(readHeadings(container).map(({ depth }) => depth)).toEqual([0, 1, 2, 0]);
  });

  it('비어 있던 제목은 들여쓰기 기준에서도 빠진다', () => {
    const container = viewer('<h1>  </h1><h3>가</h3><h4>나</h4>');

    expect(readHeadings(container).map(({ depth }) => depth)).toEqual([0, 1]);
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

  it('기준선 1px 아래에 걸친 제목도 활성이다', () => {
    // 실제로 목차를 눌렀을 때 측정한 값이다(posts/32, Flutter). 제목의
    // 레이아웃 위치가 정수가 아니라 기준선 바로 아래에 남는다.
    expect(resolveActiveIndex([-500, 96.234375, 900], 96)).toBe(1);
  });

  it('1px을 넘겨 내려온 제목은 아직 활성이 아니다', () => {
    expect(resolveActiveIndex([-500, 97.5, 900], 96)).toBe(0);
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
