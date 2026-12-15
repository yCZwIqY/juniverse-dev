const groups = [
  { title: 'Frontend', skills: ['React', 'Next.js', 'Vue.js', 'TypeScript', 'JavaScript', 'HTML · CSS'] },
  { title: 'State & UI', skills: ['TanStack Query', 'React Hook Form', 'Jotai', 'Zustand', 'Tiptap', 'Storybook', 'Testing Library', 'WAI-ARIA'] },
  { title: 'Architecture & Backend', skills: ['pnpm · Turborepo', 'Module Federation', 'SSE', 'Java · Spring Boot', 'Spring AOP', 'MyBatis', 'REST API', 'RabbitMQ'] },
  { title: 'Database & Delivery', skills: ['MariaDB · MySQL', 'AWS S3', 'Nginx · PM2', 'GitLab CI/CD', 'Docker', 'Kubernetes', 'Kustomize · ArgoCD', 'Datadog RUM'] },
];

/** 우측 레일에 들어가므로 박스를 벗기고 제목과 칩 목록만 쌓는다. */
const SkillsSection = () => (
  <section className="flex flex-col gap-4">
    <div>
      <div className="eyebrow mb-1">Skills</div>
      <h2 className="text-lg font-bold text-[var(--color-ink)]">기술</h2>
    </div>
    <div className="flex flex-col gap-4">
      {groups.map((group) => (
        <div key={group.title} className="flex flex-col gap-2">
          <h3 className="text-[0.8rem] font-semibold text-[var(--color-ink)]">{group.title}</h3>
          <ul className="flex flex-wrap gap-1.5">
            {group.skills.map((skill) => (
              <li key={skill} className="chip text-xs">
                {skill}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </section>
);

export default SkillsSection;
