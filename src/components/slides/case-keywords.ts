import { PORTFOLIO } from '@/data/portfolio';

// 슬라이드 요약의 "기술" 칸. 이력서 상세와 포트폴리오 카드가 쓰는 같은 목록을 읽어 서로 어긋나지 않게 함
export const caseKeywords = (caseId: string) => {
  const item = PORTFOLIO.cases.find((portfolioCase) => portfolioCase.id === caseId);
  if (!item) throw new Error(`Missing portfolio case: ${caseId}`);
  return item.keywords.join(' · ');
};
