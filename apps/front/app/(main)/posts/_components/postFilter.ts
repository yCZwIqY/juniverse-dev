/**
 * 목록에 걸린 필터를 사람이 읽는 문장으로 바꾼다.
 *
 * 태그와 키워드는 서로 다른 필터다. 둘을 같은 말로 적으면 화면만 보고는
 * 태그를 고른 것인지 글자를 찾은 것인지 구분할 수 없다. 제목 줄과 빈
 * 결과 문구가 같은 판단을 따로 하지 않도록 여기 한곳에 모은다.
 */
export interface PostFilter {
  /** 키워드. 제목과 본문에서 찾는다. */
  search?: string;
  /** 태그. 정확히 일치하는 것만 찾는다. */
  tag?: string;
}

const clean = ({ search, tag }: PostFilter) => ({
  search: search?.trim() ?? '',
  tag: tag?.trim() ?? '',
});

/** 제목 아래 한 줄. 걸린 필터가 없으면 null이다. */
export const describeFilter = (filter: PostFilter): string | null => {
  const { search, tag } = clean(filter);

  if (tag && search) return `#${tag} 태그에서 "${search}" 검색 결과`;
  if (tag) return `#${tag} 태그가 붙은 글`;
  if (search) return `"${search}" 검색 결과`;
  return null;
};

/** 결과가 하나도 없을 때 보여줄 문장. */
export const describeEmpty = (filter: PostFilter): string => {
  const { search, tag } = clean(filter);

  if (tag && search) return `#${tag} 태그에는 "${search}" 검색 결과가 없습니다.`;
  if (tag) return `#${tag} 태그가 붙은 글이 없습니다.`;
  if (search) return `"${search}" 검색 결과가 없습니다.`;
  return '아직 글이 없습니다.';
};
