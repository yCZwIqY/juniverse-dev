// 첫 경력 시작월 (씨알에스큐브 입사, 2021.12)
const CAREER_START_DATE = new Date(2021, 11, 1);

const getCareerDuration = (from: Date, to: Date = new Date()) => {
  let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  if (to.getDate() < from.getDate()) months -= 1;

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  return remainingMonths === 0 ? `${years}년차` : `${years}년 ${remainingMonths}개월차`;
};

/** 이력서 한 장의 머리글. 이름과 소개는 왼쪽, 요약 지표는 오른쪽에 붙는다. */
const MyInfoSection = () => {
  const careerDuration = getCareerDuration(CAREER_START_DATE);

  const stats = [
    { label: 'Experience', value: careerDuration },
    { label: 'Focus', value: 'Frontend' },
    { label: 'Experience Areas', value: 'B2B · AI 서비스' },
  ];

  return (
    <header className="flex flex-col gap-6 border-b border-[var(--color-hairline)] pb-7 md:flex-row md:justify-between md:gap-10">
      <div className="flex flex-col gap-3">
        <div className="eyebrow">About Me</div>
        <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-[var(--color-ink-strong)]">
          {careerDuration} 웹 개발자 이지윤입니다
        </h1>
        <p className="max-w-[620px] text-sm md:text-base leading-relaxed text-[var(--color-body)]">
          React · Vue · TypeScript로 복잡한 업무 흐름을 사용하기 쉬운 화면으로 만드는 개발자입니다. 의약품 관리
          솔루션과 공공기관 업무 시스템, AI 서비스의 프론트엔드를 개발해 왔습니다.
        </p>
        <p className="max-w-[620px] text-sm md:text-base leading-relaxed text-[var(--color-body)]">
          공통 UI와 API 구조를 설계하고, 실시간 응답과 복잡한 상태를 일관되게 다루는 데 관심이 있습니다. Java ·
          Spring Boot 서버 개발부터 배포·운영까지 경험하며 서비스 전체의 흐름을 함께 고민합니다.
        </p>
      </div>

      <div className="flex flex-row flex-wrap gap-2 md:min-w-[180px] md:shrink-0 md:flex-col">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-0.5 rounded-[var(--radius-sm)] border border-[var(--color-hairline)] px-3 py-2"
          >
            <span className="font-mono text-[0.6rem] uppercase tracking-widest text-[var(--color-mute)]">
              {stat.label}
            </span>
            <span className="text-sm font-semibold text-[var(--color-ink)]">{stat.value}</span>
          </div>
        ))}
      </div>
    </header>
  );
};

export default MyInfoSection;
