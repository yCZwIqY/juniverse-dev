/**
 * 목차가 보는 제목 목록과, 지금 읽고 있는 제목을 고르는 규칙.
 *
 * 목록은 렌더된 본문 DOM 한 곳에서만 만든다. 예전에는 본문 HTML 문자열을
 * 따로 파싱해 목록을 만들고, 스크롤할 때는 제목 글자로 본문을 다시 찾았다.
 * 출처가 둘이면 같은 제목이 두 번 나올 때 둘을 구분할 수 없다. 제목
 * 엘리먼트를 그대로 들고 있으면 그 연결이 끊어지지 않는다.
 */

const HEADING_SELECTOR = 'h1, h2, h3, h4, h5, h6';

export interface HeadingEntry {
  /** 본문에 렌더된 제목 그 자체. 글자가 겹쳐도 가리키는 곳이 흔들리지 않는다. */
  element: HTMLElement;
  /** h1이면 1, h2면 2. */
  level: number;
  text: string;
}

/** 본문 컨테이너에서 제목을 문서 순서대로 읽는다. 글자가 빈 제목은 뺀다. */
export const readHeadings = (container: ParentNode): HeadingEntry[] =>
  Array.from(container.querySelectorAll<HTMLElement>(HEADING_SELECTOR))
    .map((element) => ({
      element,
      level: Number(element.tagName[1]),
      text: element.textContent?.trim() ?? '',
    }))
    .filter(({ text }) => text.length > 0);

/**
 * 지금 읽고 있는 제목. 기준선 위로 올라간 제목 중 마지막 것이다.
 *
 * 화면에 보이는 제목을 모으는 방식은 제목 사이가 한 화면보다 길면 아무것도
 * 고르지 못한다. "기준선을 지났는가"는 스크롤 위치의 함수라서 글의 어느
 * 지점에서도 답이 하나로 정해진다.
 *
 * @param tops 제목들의 화면 기준 top 좌표. 문서 순서.
 * @param line 기준선. 헤더에 가리지 않는 첫 줄의 y 좌표.
 * @returns 활성 제목의 인덱스. 첫 제목에 닿기 전이면 -1.
 */
export const resolveActiveIndex = (tops: number[], line: number): number => {
  let active = -1;
  tops.forEach((top, index) => {
    if (top <= line) active = index;
  });
  return active;
};
