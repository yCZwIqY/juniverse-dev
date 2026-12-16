/**
 * 프로젝트 본문은 하나의 HTML 덩어리로 내려온다. 화면에서는 제목마다
 * 카드를 끊어 보여주고, 레일의 목차도 같은 끊김을 따라가야 한다.
 * 두 곳이 각자 제목을 찾으면 목록이 어긋날 수 있어서 여기서 한 번만 쪼갠다.
 */
export interface ProjectSection {
  /** 목차 링크와 본문 카드를 잇는 앵커. 제목 글자가 아니라 순서로 만든다. */
  id: string;
  title: string;
  level: 1 | 2 | 3;
  bodyHtml: string;
}

const stripHtml = (value: string) =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const toLevel = (raw: string): ProjectSection['level'] => {
  const n = Number(raw);
  return n === 1 || n === 3 ? n : 2;
};

/**
 * h1부터 h3까지를 경계로 본문을 자른다. 제목 앞에 글이 있으면 '소개'로 묶고,
 * 제목이 하나도 없으면 전체를 'Details' 한 덩어리로 둔다.
 */
export const groupByHeading = (html: string): ProjectSection[] => {
  const headingRegex = /<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  const matches = Array.from(html.matchAll(headingRegex));

  if (matches.length === 0) {
    return [{ id: 'sec-0', title: 'Details', level: 2, bodyHtml: html.trim() || '<p></p>' }];
  }

  const sections: ProjectSection[] = [];
  const introHtml = html.slice(0, matches[0].index ?? 0).trim();
  if (introHtml) {
    sections.push({ id: 'sec-0', title: '소개', level: 2, bodyHtml: introHtml });
  }

  matches.forEach((match, idx) => {
    const headingStart = match.index ?? 0;
    const headingHtml = match[0] ?? '';
    const bodyStart = headingStart + headingHtml.length;
    const nextStart = matches[idx + 1]?.index ?? html.length;

    sections.push({
      id: `sec-${sections.length}`,
      title: stripHtml(match[2] ?? '') || `Section ${idx + 1}`,
      level: toLevel(match[1] ?? '2'),
      bodyHtml: html.slice(bodyStart, nextStart).trim() || '<p></p>',
    });
  });

  return sections;
};
