import { PORTFOLIO } from '@/data/portfolio';
import { RESUME } from '@/data/resume';

// 포트폴리오 사례에 이력서 쪽 시각 자료를 합친 목록. 순서는 PORTFOLIO.cases를 그대로 따른다
export const PORTFOLIO_CASES = PORTFOLIO.cases.map((item) => {
  if ('visualization' in item) return item;

  const project = RESUME.projects.find(({ href }) => href === `/portfolio/#${item.id}`);

  if (!project) {
    throw new Error(`Missing resume project visualization for portfolio case: ${item.id}`);
  }

  return { ...item, visualization: project.visualization };
});

export type PortfolioCase = (typeof PORTFOLIO_CASES)[number];

const services = RESUME.experiences.flatMap((experience) => ('services' in experience ? experience.services : []));

export const PORTFOLIO_GROUPS = [...new Set(PORTFOLIO_CASES.map(({ context }) => context))].map((context) => {
  const [company, organization] = context.split(' · ');

  return {
    context,
    company,
    organization,
    service: services.find(({ name }) => name === organization),
    cases: PORTFOLIO_CASES.filter((item) => item.context === context),
  };
});

export const portfolioCasePath = (id: string) => `/portfolio/${id}/`;

// 슬라이드를 만든 사례. 사례 페이지는 이 사례에서 슬라이드를 먼저 보여 준다
// 새 사례를 추가하면 src/pages/portfolio/[id].astro의 CASE_SLIDES에도 컴포넌트를 연결한다
export const CASES_WITH_SLIDES = new Set(['payment-consistency']);

// 예전 /portfolio/#id 링크(이력서, PDF)를 사례 페이지로 옮기기 위한 표. 사례 안의 묶음 id도 포함한다
export const PORTFOLIO_ANCHOR_REDIRECTS: Record<string, string> = Object.fromEntries(
  PORTFOLIO_CASES.flatMap((item) => {
    const casePath = portfolioCasePath(item.id);
    const groupIds = ('decisionGroups' in item ? item.decisionGroups : []).flatMap((group) =>
      'id' in group ? [group.id] : [],
    );

    return [[item.id, casePath], ...groupIds.map((groupId) => [groupId, `${casePath}#${groupId}`])];
  }),
);
