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
  /** 들여쓰기 칸 수. 이 글에서 가장 얕은 제목이 0칸이다. */
  depth: number;
}

/** 본문 컨테이너에서 제목을 문서 순서대로 읽는다. 글자가 빈 제목은 뺀다. */
export const readHeadings = (container: ParentNode): HeadingEntry[] => {
  const found = Array.from(container.querySelectorAll<HTMLElement>(HEADING_SELECTOR))
    .map((element) => ({
      element,
      level: Number(element.tagName[1]),
      text: element.textContent?.trim() ?? '',
    }))
    .filter(({ text }) => text.length > 0);

  if (!found.length) return [];

  // 글마다 쓰는 레벨이 다르다. h2부터 시작하는 글을 h1 자리만큼 비워 두면
  // 좁은 목차에서 글자 들어갈 자리만 줄어든다. 레벨을 그대로 쓰지 않고 그
  // 글에서 가장 얕은 레벨을 0칸으로 잡는다.
  const shallowest = Math.min(...found.map(({ level }) => level));
  return found.map((heading) => ({ ...heading, depth: heading.level - shallowest }));
};

/**
 * 기준선에 주는 여유. 1px이다.
 *
 * 제목의 레이아웃 위치는 96.234375처럼 정수가 아니고, 스크롤 위치는 정수로
 * 떨어진다. 그래서 목차를 눌러 제목을 기준선에 정확히 맞춰 보내도 제목의
 * top은 기준선보다 1px 미만 아래에 남는다. 여유가 없으면 누른 줄 대신 바로
 * 앞 줄이 켜진다. 제목이 1px 간격으로 붙는 일은 없으니 이 여유가 다른 줄을
 * 잘못 고르게 만들지는 않는다.
 */
const LINE_TOLERANCE = 1;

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
    if (top <= line + LINE_TOLERANCE) active = index;
  });
  return active;
};
