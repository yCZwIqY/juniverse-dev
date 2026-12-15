const qualifications = [
  { title: '소프트웨어공학 학사', description: '고려사이버대학교 · 2026.08 졸업' },
  { title: '정보처리기사', description: '한국산업인력공단 · 2026.06 취득' },
  { title: '프로그래밍기능사', description: '한국산업인력공단 · 2020.12 취득' },
];

const EducationSection = () => (
  <section className="flex flex-col gap-4">
    <div>
      <div className="eyebrow mb-1">Education & Certifications</div>
      <h2 className="text-lg font-bold text-[var(--color-ink)]">학력 · 자격</h2>
    </div>
    <ul className="divide-y divide-[var(--color-hairline-soft)]">
      {qualifications.map((qualification) => (
        <li key={qualification.title} className="flex flex-col gap-0.5 py-3 first:pt-0">
          <span className="text-sm font-semibold text-[var(--color-ink)]">{qualification.title}</span>
          <span className="text-xs text-[var(--color-body)]">{qualification.description}</span>
        </li>
      ))}
    </ul>
  </section>
);

export default EducationSection;
