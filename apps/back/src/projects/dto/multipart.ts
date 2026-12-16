/**
 * 멀티파트 요청에서는 모든 필드가 문자열로 도착한다. 프로젝트 폼은
 * 이미지와 함께 보내야 해서 JSON이 아니라 multipart/form-data를 쓴다.
 *
 * 전역 ValidationPipe가 transform: true로 걸려 있으므로, 이 함수들을
 * @Transform에 물리면 컨트롤러에 닿기 전에 값이 제 타입으로 바뀐다.
 */

/** 문자열이 아니면 이미 제 타입이다. 건드리지 않는다. */
const needsParsing = (value: unknown): value is string =>
  typeof value === 'string';

/**
 * JSON으로 읽어보고 실패하면 fallback을 쓴다.
 * 관리자 폼은 JSON을 보내지만, 손으로 만든 요청은 쉼표 목록을 보낼 수 있다.
 */
const parseJsonOr = <T>(value: string, fallback: (raw: string) => T): T => {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback(value);
  }
};

const splitByComma = (raw: string): string[] =>
  raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

/** JSON 배열이거나 쉼표로 이어 붙인 목록. 둘 다 받는다. */
export const toStringList = ({ value }: { value: unknown }): unknown =>
  needsParsing(value) ? parseJsonOr(value, splitByComma) : value;

/** 체크박스는 'true' 문자열로 온다. 그 밖의 값은 전부 false다. */
export const toBoolean = ({ value }: { value: unknown }): unknown =>
  needsParsing(value) ? value === 'true' : value;

/** JSON 객체. 깨져 있으면 빈 객체로 떨어뜨리고 요청 자체는 살린다. */
export const toRecord = ({ value }: { value: unknown }): unknown =>
  needsParsing(value) ? parseJsonOr(value, () => ({})) : value;

/** JSON 문자열 배열. 깨져 있으면 빈 배열로 떨어뜨린다. */
export const toUrlList = ({ value }: { value: unknown }): unknown =>
  needsParsing(value) ? parseJsonOr(value, () => []) : value;
