import Link from 'next/link';

// 홈에서는 이름표 수준으로만 보여주고, 자세한 목록은 /about-me 의 Skills 가 가진다.
const STACK = ['Next.js', 'React', 'TypeScript', 'React Native', 'NestJS', 'Spring Boot', 'PostgreSQL', 'Docker'];

const HeroCard = () => {
  return (
    <section className="w-full min-h-[38svh] flex flex-col justify-center items-center gap-4 text-center py-6 reveal">
      <div className="eyebrow">Frontend Developer · 5Y</div>
      <h1 className="text-3xl md:text-5xl font-bold leading-tight tracking-tight text-[var(--color-ink)]">
        웹을 만드는 개발자
        <br />
        이지윤의 기술 블로그
      </h1>
      <p className="text-base text-[var(--muted-foreground)] max-w-[520px] leading-relaxed">
        Next.js · NestJS · 성능과 DX를 함께 고민하는 웹 개발자입니다.
      </p>
      <div className="flex gap-2 flex-wrap justify-center mt-1">
        {STACK.map((stack) => (
          <span key={stack} className="chip">
            {stack}
          </span>
        ))}
      </div>
      <Link
        href="/about-me"
        prefetch={false}
        className="mt-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--color-ink)] transition-colors"
      >
        About me →
      </Link>
    </section>
  );
};

export default HeroCard;
