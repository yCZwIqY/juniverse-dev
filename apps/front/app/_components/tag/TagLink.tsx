'use client';

import Link from 'next/link';
import { useNavigationLoading } from '@/app/_components/navigation/NavigationLoadingProvider';

interface TagLinkProps {
  tag: string;
  className?: string;
}

/**
 * 태그 칩. 누르면 그 태그가 붙은 글만 모아 보여준다.
 *
 * 목록 카드와 글 상세 양쪽에서 쓰므로 `/posts?tag=` 주소를 여기 한곳에서만
 * 만든다. 누르는 곳이 달라도 결과 주소는 같다.
 *
 * button이 아니라 link다. 가운데 클릭과 새 탭 열기가 되어야 한다.
 *
 * `pointer-events-auto relative z-10`은 칩 자신이 지닌다. 카드 전체가
 * 링크인 자리에 놓여도 칩만 따로 눌린다. 감싸는 쪽에 주면 칩이 없는
 * 빈 공간까지 클릭을 삼켜서 카드가 그만큼 안 눌린다.
 */
const TagLink = ({ tag, className }: TagLinkProps) => {
  const { startNavigation } = useNavigationLoading();

  return (
    <Link
      href={`/posts?tag=${encodeURIComponent(tag)}`}
      onClick={() => startNavigation()}
      className={`chip pointer-events-auto relative z-10 ${className ?? ''}`}
    >
      #{tag}
    </Link>
  );
};

export default TagLink;
