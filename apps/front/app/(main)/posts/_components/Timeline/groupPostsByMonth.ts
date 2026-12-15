import type { PostData } from 'apis';

export interface MonthGroup {
  /** 정렬과 React key 에 쓰는 2026-12 형태 */
  key: string;
  /** 화면에 찍는 2026.12 형태 */
  label: string;
  posts: PostData[];
}

// createdAt 은 UTC 로 내려온다. 월 묶음과 항목의 날짜를 같은 시간대로 계산하지 않으면
// 한국 시간 새벽에 쓴 글이 11월 묶음 아래에서 12월 1일로 표시된다.
const TIME_ZONE = 'Asia/Seoul';

const monthFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit' });
const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const formatPostDate = (createdAt: string) =>
  dateFormat.format(new Date(createdAt)).replace(/\.\s/g, '.').replace(/\.$/, '');

/**
 * 받은 순서를 그대로 두고 월이 바뀌는 지점에서만 묶음을 연다.
 * API 가 정렬을 바꾸면 같은 달 머리글이 두 번 나올 뿐, 순서가 뒤집히지는 않는다.
 */
export const groupPostsByMonth = (posts: PostData[]): MonthGroup[] =>
  posts.reduce<MonthGroup[]>((groups, post) => {
    const key = monthFormat.format(new Date(post.createdAt));
    const current = groups[groups.length - 1];

    if (current?.key === key) current.posts.push(post);
    else groups.push({ key, label: key.replace('-', '.'), posts: [post] });

    return groups;
  }, []);
