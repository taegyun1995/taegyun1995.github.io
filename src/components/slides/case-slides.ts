import AdditionalWorkSlides from '@/components/slides/AdditionalWorkSlides.astro';
import ApmActiveRequestSlides from '@/components/slides/ApmActiveRequestSlides.astro';
import ApmRequestMetricsSlides from '@/components/slides/ApmRequestMetricsSlides.astro';
import DomainMigrationSlides from '@/components/slides/DomainMigrationSlides.astro';
import FulfillmentSlides from '@/components/slides/FulfillmentSlides.astro';
import PaymentSlides from '@/components/slides/PaymentSlides.astro';
import ProcessModelSlides from '@/components/slides/ProcessModelSlides.astro';
import QueryPerformanceSlides from '@/components/slides/QueryPerformanceSlides.astro';

// 사례 id별 슬라이드. 사례를 추가하면 여기에도 연결한다 (빠지면 빌드가 실패한다)
export const CASE_SLIDES = {
  'ezis-apm-active-requests': ApmActiveRequestSlides,
  'ezis-apm-request-metrics': ApmRequestMetricsSlides,
  'payment-consistency': PaymentSlides,
  'process-modernization': ProcessModelSlides,
  'domain-migration': DomainMigrationSlides,
  'external-integrations': FulfillmentSlides,
  'query-performance': QueryPerformanceSlides,
};

export const ADDITIONAL_WORK_SLIDE_ID = 'additional-work';
export { AdditionalWorkSlides };

export const getCaseSlides = (id: string) => {
  const slides = CASE_SLIDES[id as keyof typeof CASE_SLIDES];
  if (!slides) throw new Error(`Missing slides for portfolio case: ${id}`);
  return slides;
};
