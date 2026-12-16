import { describe, expect, it } from 'vitest';

import { groupByHeading } from './projectSections';

/**
 * 본문 카드와 레일 목차가 같은 배열을 쓴다. 이 함수가 끊는 지점이 달라지면
 * 목차 링크가 엉뚱한 카드로 가거나 카드 하나가 목차에서 빠진다.
 */
describe('groupByHeading', () => {
  it('제목을 경계로 본문을 자른다', () => {
    const s = groupByHeading('<h2>목표</h2><p>가</p><h2>구성</h2><p>나</p>');

    expect(s.map((x) => x.title)).toEqual(['목표', '구성']);
    expect(s[0].bodyHtml).toBe('<p>가</p>');
    expect(s[1].bodyHtml).toBe('<p>나</p>');
  });

  it('첫 제목 앞의 글은 소개로 묶는다', () => {
    const s = groupByHeading('<p>머리말</p><h2>목표</h2><p>가</p>');

    expect(s.map((x) => x.title)).toEqual(['소개', '목표']);
    expect(s[0].bodyHtml).toBe('<p>머리말</p>');
  });

  it('제목이 없으면 전체를 한 덩어리로 둔다', () => {
    const s = groupByHeading('<p>본문뿐</p>');

    expect(s).toHaveLength(1);
    expect(s[0].title).toBe('Details');
    expect(s[0].bodyHtml).toBe('<p>본문뿐</p>');
  });

  it('빈 본문도 카드 하나를 만든다', () => {
    expect(groupByHeading('')[0].bodyHtml).toBe('<p></p>');
  });

  it('id는 순서로 매기고 서로 겹치지 않는다', () => {
    const s = groupByHeading('<p>머리말</p><h2>같은 제목</h2><p>가</p><h2>같은 제목</h2><p>나</p>');
    const ids = s.map((x) => x.id);

    expect(ids).toEqual(['sec-0', 'sec-1', 'sec-2']);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('h1부터 h3까지만 경계로 본다', () => {
    const s = groupByHeading('<h1>하나</h1><p>가</p><h4>넷</h4><p>나</p>');

    expect(s.map((x) => x.title)).toEqual(['하나']);
    expect(s[0].bodyHtml).toContain('<h4>넷</h4>');
  });

  it('제목 레벨을 1에서 3 사이로 지킨다', () => {
    const s = groupByHeading('<h1>a</h1><p>.</p><h2>b</h2><p>.</p><h3>c</h3><p>.</p>');

    expect(s.map((x) => x.level)).toEqual([1, 2, 3]);
  });

  it('제목 안의 태그는 걷어내고 글자만 남긴다', () => {
    const s = groupByHeading('<h2>핵심 <strong>구현</strong>&nbsp;내용</h2><p>가</p>');

    expect(s[0].title).toBe('핵심 구현 내용');
  });

  it('속성이 붙은 제목도 찾는다', () => {
    const s = groupByHeading('<h2 class="x" style="color:red">제목</h2><p>가</p>');

    expect(s[0].title).toBe('제목');
  });

  it('내용이 빈 섹션은 빈 문단으로 채운다', () => {
    const s = groupByHeading('<h2>빈 절</h2><h2>다음</h2><p>가</p>');

    expect(s[0].bodyHtml).toBe('<p></p>');
  });
});
