import { describe, expect, it } from 'vitest';

import { describeEmpty, describeFilter } from './postFilter';

/**
 * 이 함수들이 하는 일은 하나다. 태그로 거른 결과와 키워드로 찾은 결과를
 * 독자가 구분할 수 있게 만드는 것. 두 경우의 문장이 같아지면 분리한 의미가
 * 없으므로 그 점을 직접 검사한다.
 */
describe('describeFilter', () => {
  it('필터가 없으면 적을 말이 없다', () => {
    expect(describeFilter({})).toBeNull();
    expect(describeFilter({ search: '  ', tag: '' })).toBeNull();
  });

  it('키워드만 걸리면 검색 결과라고 적는다', () => {
    expect(describeFilter({ search: '테스트' })).toBe('"테스트" 검색 결과');
  });

  it('태그만 걸리면 태그라고 적는다', () => {
    expect(describeFilter({ tag: 'React' })).toBe('#React 태그가 붙은 글');
  });

  it('같은 글자라도 태그와 키워드는 다르게 적는다', () => {
    expect(describeFilter({ tag: 'React' })).not.toBe(describeFilter({ search: 'React' }));
  });

  it('둘 다 걸리면 둘 다 적는다', () => {
    const line = describeFilter({ tag: 'React', search: '테스트' });

    expect(line).toContain('#React');
    expect(line).toContain('"테스트"');
  });
});

describe('describeEmpty', () => {
  it('필터가 없으면 글이 없다고만 적는다', () => {
    expect(describeEmpty({})).toBe('아직 글이 없습니다.');
  });

  it('무엇을 찾다 못 찾았는지 문장에 남긴다', () => {
    expect(describeEmpty({ search: '테스트' })).toBe('"테스트" 검색 결과가 없습니다.');
    expect(describeEmpty({ tag: 'React' })).toBe('#React 태그가 붙은 글이 없습니다.');
    expect(describeEmpty({ tag: 'React', search: '테스트' })).toBe(
      '#React 태그에는 "테스트" 검색 결과가 없습니다.',
    );
  });
});
