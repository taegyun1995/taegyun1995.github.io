import { EZIS_APM_ACTIVE_REQUEST_FLOW, EZIS_APM_CASE_ID, EZIS_APM_PERIOD, ODS_FULFILLMENT_PERIOD } from '@/data/portfolio';

export const RESUME = {
  name: '이태균',
  title: 'Java·Spring 백엔드 개발자',
  experienceLabel: '경력 3년+',
  // 사진 경로 (public 폴더 기준). 비워 두면 사진 칸을 표시하지 않음
  // 지금은 증명사진(3:4). 정사각형 이미지로 바꾸면 photoShape를 'square'로 변경
  photo: '/images/resume-photo.jpg' as string,
  photoShape: 'portrait' as 'square' | 'portrait',
  // PDF에도 사진을 넣을지. 격식 있는 곳에 제출할 때는 false로 두면 PDF에서만 빠짐
  photoInPdf: true as boolean,
  introduction:
    'PG사, 택배사, 고객사 서버처럼 제가 통제할 수 없는 시스템과 데이터를 주고받는 백엔드를 만들어 왔습니다. 같은 요청이 다시 오거나 응답이 끊겨도 결제가 어긋나지 않게 했고, 고객사 서버에서 쏟아지는 수집 데이터를 받아 진행 중인 요청의 SQL과 스레드를 요청이 끝나기 전에 보여주도록 했습니다.',
  contacts: [
    {
      label: 'Phone',
      value: '010-5035-4188',
      href: 'tel:010-5035-4188',
    },
    {
      label: 'Email',
      value: 'needle12s@gmail.com',
      href: 'mailto:needle12s@gmail.com',
    },
    {
      label: 'GitHub',
      value: 'github.com/taegyun1995',
      href: 'https://github.com/taegyun1995',
    },
    {
      label: 'Blog',
      value: 'gyunny.tistory.com',
      href: 'https://gyunny.tistory.com/',
    },
  ],
  experiences: [
    {
      company: '위데이터랩',
      organization: '인공지능연구소 AI기술팀',
      role: '선임연구원',
      period: '2025.08 - 현재',
      featuredProjectHref: `/portfolio/#${EZIS_APM_CASE_ID}`,
      description:
        'EZIS APM과 ODS 백엔드를 병행 개발',
      // 담당 서비스 소개. 이력서 경력 칸과 포트폴리오의 서비스별 묶음 제목 아래에 표시
      services: [
        {
          name: 'EZIS APM',
          description:
            '고객사 개발·운영팀이 느린 요청과 오류를 추적하는 온프레미스 APM 제품(납품 전)',
        },
        {
          name: 'ODS',
          description:
            '병원의 치아 교정 장치 주문과 관리자의 생산·배송을 처리하는 시스템(납품 완료)',
        },
      ],
      // description이 없는 항목은 이력서에 표시하지 않음. 결과 한 줄을 채우면 '그 외 기여'에 나타남
      additionalContributions: [
        {
          printKey: 'experience-0-contribution-ods-operations',
          title: 'ODS 운영 업무',
        },
      ],
    },
    {
      company: '지오아이티',
      organization: '서비스사업부',
      role: '팀원',
      period: '2023.11 - 2025.08',
      description:
        '해양 대기질 측정 시스템과 마리나 예약 시스템의 백엔드 개발, 운영 유지보수(SI·SM)',
      additionalContributions: [],
    },
  ],
  strengths: [
    {
      title: '데이터 정합성',
      description: '승인 웹훅이 다시 와도 주문과 포인트는 한 번만 반영됩니다. 취소 응답이 오지 않으면 PG의 거래 상태부터 확인하도록 구현했습니다.',
      detail: 'PortOne · 결제 웹훅 · 재처리',
    },
    {
      title: '운영 진단',
      description: '운영 화면에서 진행 중인 요청의 SQL과 스레드를 볼 수 있게 했습니다. 부하 테스트에서 Queue 수신 병목을 찾아 고쳤고, 1,000 TPS로 15분 동안 큐에서 버려진 데이터가 없었습니다.',
      detail: 'OpenTelemetry Java Agent · OTLP',
    },
    {
      title: '쿼리 성능',
      description: '날짜를 문자열로 바꿔 비교하던 월 조회 쿼리에서 전체 스캔을 찾았습니다. 날짜 범위 조건과 복합 인덱스 순서를 바꿔 운영 조회 시간을 약 7분 40초에서 3.4초로 줄였습니다.',
      detail: 'MariaDB 실행계획 · 복합 인덱스',
    },
  ],
  projects: [
    {
      printKey: 'experience-0-project-0',
      company: '위데이터랩',
      period: '2026.03 - 2026.05',
      title: 'PG 승인 후 저장 실패와 취소 응답 유실 대응',
      careerHighlights: [
        {
          lead: '처리가 끊긴 결제를 PG 상태와 대조해 복구',
          detail: ' · PortOne으로 EasyPay와 PayPal을 연동하고 저장 실패 시 보상 취소와 웹훅 서명 검증을 운영에 반영',
        },
      ],
      resumeBullets: [
        {
          lead: '같은 승인 웹훅이 다시 와도 주문과 포인트는 한 번만 반영',
          detail: ' · EasyPay 웹훅을 저장해 두고 결제 행을 잠가 두 번 처리되지 않게 함',
        },
        {
          lead: '취소 응답이 끊겨도 PG 조회로 취소 여부를 판단',
          detail: ' · PayPal 취소 요청과 멱등 키를 호출 전에 저장하고, 이미 취소된 거래는 추가 요청 없이 확정',
        },
      ],
      visualization: {
        kind: 'payment-flow',
        caption: '승인 처리 중단과 취소 응답 유실의 복구 흐름',
        transactionBoundary: 'PayPal 취소는 작업 저장 → 트랜잭션 밖에서 PG 호출 → 확인된 결과를 DB에 반영',
        scenarios: [
          {
            name: 'EasyPay 승인 처리 중단',
            steps: ['승인 웹훅 저장', '중단 후 PG 승인 대조', '주문·적립·웹훅 완료 함께 커밋'],
          },
          {
            name: 'PayPal 관리자 취소 응답 유실',
            steps: ['취소 작업·멱등 키·본문 저장', '취소 응답 유실', 'PG 결제·취소 내역 조회'],
            outcomes: [
              { condition: '전체 취소 확인', action: '추가 요청 없이 내부 취소 확정', confirmed: true },
              { condition: '승인 상태 · 재시도 가능', action: '같은 멱등 키·본문으로 재요청' },
              { condition: '상태 확정 불가', action: '미완료 상태로 남기고 PG 재조회' },
            ],
          },
        ],
      },
      href: '/portfolio/#payment-consistency',
    },
    {
      printKey: 'experience-0-project-2',
      company: '위데이터랩',
      period: '2025.12 - 2026.10',
      title: '교정 공정 3종의 접수·보증 규칙을 V2로 분리',
      pdfCore: false,
      careerHighlights: [
        {
          lead: '추가 교정 공정 3종의 접수·보증 규칙 분리',
          detail: ' · 공정별 V2 모델로 데이터를 옮긴 뒤 미사용 V1 테이블 11개와 엔티티 18개 제거',
        },
      ],
      resumeBullets: [
        {
          lead: '기본 공정에 쌓인 분기를 공정별 V2 모델로 이전',
          detail: ' · 공정마다 다른 접수 조건, 보증 횟수, 상태 흐름을 공정별 API와 모델에서 관리',
        },
        {
          lead: '기존 운영 데이터를 V2 모델로 이관',
          detail: '한 뒤 쓰지 않는 V1 테이블 11개, 엔티티 18개와 관련 API 제거',
        },
      ],
      visualization: {
        kind: 'process-model',
        caption: '접수·보증 규칙을 공정별 모델로 이동',
        before: { title: '기본 공정에 조건 분기 집중', detail: '한 경로에서 추가 공정 3종의 접수·보증 규칙 처리' },
        after: { title: '추가 공정 3종에 독립 모델 적용', detail: '공정별로 접수 조건·보증 규칙·상태 전이 관리' },
        stepsLabel: '데이터 이전 순서',
        steps: ['공정별 V2 모델 구현', '기존 데이터 이관', '미사용 V1 정리'],
      },
      href: '/portfolio/#process-modernization',
    },
    {
      printKey: 'experience-0-project-4',
      company: '위데이터랩',
      period: '2026.06 - 2026.08',
      title: '도메인 이전 스킬로 12개 도메인 Modular Monolith 전환',
      careerHighlights: [
        {
          lead: '도메인 이전 스킬로 12개 도메인을 Modular Monolith로 이전',
          detail: ' · 분석은 서브 에이전트가, 파일 이동과 PR 승인은 사람이 맡도록 설계',
        },
      ],
      resumeBullets: [
        {
          lead: '도메인 이전 스킬을 만들어 12개 도메인을 같은 구조로 이전',
          detail: ' · 첫 도메인은 4일, 이후에는 빠르면 하루에 하나씩',
        },
        {
          lead: '분석은 서브 에이전트, 완료는 빌드와 테스트로 판정',
          detail: ' · 경로만 옮기고 API와 DB는 그대로 둔 채 구 참조 0개와 전체 테스트 통과를 확인',
        },
      ],
      visualization: {
        kind: 'process-model',
        caption: '도메인마다 같은 순서로 이전',
        before: { title: '레이어드 구조', detail: 'api와 domain 패키지에 도메인 코드가 흩어져 있음' },
        after: { title: '도메인별 Modular Monolith', detail: '도메인 패키지 아래에 엔티티, 서비스, API를 모음' },
        stepsLabel: '이전 순서',
        steps: ['7개 관점 병렬 분석', '사람이 결정하고 승인', '빌드와 테스트로 완료 판정'],
      },
      href: '/portfolio/#domain-migration',
    },
    {
      printKey: 'experience-0-project-1',
      company: '위데이터랩',
      period: ODS_FULFILLMENT_PERIOD,
      title: 'MES·GoodsFlow 연동으로 생산·배송 수작업 자동화',
      pdfCore: false,
      careerHighlights: [
        {
          lead: '생산 상태 입력과 송장 발급, 배송 추적 자동화',
          detail: ' · MES와 GoodsFlow 연동으로 월 200건 이상 배송을 관리자 수작업 없이 완료',
        },
      ],
      resumeBullets: [
        {
          lead: '관리자 수작업 없이 월 200건 이상 배송 완료까지 자동 처리',
          detail: ' · MES 생산 계획 전달과 상태 수신, GoodsFlow 송장 발급과 배송 추적 연동',
        },
        {
          lead: '여러 품목을 배송 한 건으로 묶고 송장 주소를 등록 시점 값으로 고정',
          detail: ' · 배송 추적은 타임아웃과 5xx만 지수 백오프로 최대 3회 재시도',
        },
      ],
      visualization: {
        kind: 'fulfillment-map',
        caption: '생산 완료부터 배송 완료까지의 흐름',
        production: { name: 'ODS 생산계획', event: 'MES 생산 완료 반영 후 출고 요청' },
        shipment: { name: 'GoodsFlow · 외부 연동', event: '송장 요청 · 배송 웹훅' },
        stages: ['출고', '포장', '송장', '배송'],
        handoff: '배송 결과를 생산계획 단위로 공정에 전달',
        completion: '배송이 끝나면 공정 단계와 이력을 갱신',
        constraint: '포장 완료 시 품목을 배송 한 건으로 묶고, 송장 주소는 등록 시점 값으로 고정',
      },
      href: '/portfolio/#external-integrations',
    },
    {
      printKey: 'experience-0-project-3',
      company: '위데이터랩',
      period: EZIS_APM_PERIOD,
      title: 'EZIS APM 진행 중 요청 진단과 수집 병목 개선',
      careerHighlights: [
        {
          lead: '진행 중 요청의 SQL과 스레드 조회 기능 구현',
          detail: ' · 부하 테스트에서 찾은 Queue 수신 병목을 고쳐 1,000 TPS로 15분 동안 버려진 데이터 0건',
        },
      ],
      resumeBullets: [
        {
          lead: '부하 테스트에서 찾은 수신 병목을 고쳐 1,000 TPS로 15분 동안 버려진 데이터 0건',
          detail: ' · 기존 방식은 31초 만에 4.9만 건이 버려져 테스트 중단',
        },
        {
          lead: '진행 중 요청의 SQL과 스레드 상세를 3초마다 수집',
          detail: ' · 백엔드 2명인 팀에서 OpenTelemetry 전환을 이어받아 Agent 확장과 조회 API를 구현',
        },
      ],
      visualization: EZIS_APM_ACTIVE_REQUEST_FLOW,
      href: `/portfolio/#${EZIS_APM_CASE_ID}`,
    },
    {
      printKey: 'experience-1-project-0',
      company: '지오아이티',
      period: '2024.04',
      title: '해양 대기질 월 조회 약 7분 40초 → 3.4초',
      careerHighlights: [
        {
          lead: '해양 대기질 월 조회 쿼리 약 7분 40초 → 3.4초',
          detail: ' · 실행계획에서 전체 스캔을 찾아 날짜 범위 조건으로 변경하고 복합 인덱스 순서 조정',
        },
      ],
      resumeBullets: [
        {
          lead: '월 조회의 조인 쿼리에서 측정 테이블 Full Table Scan 발견',
          detail: ' · 실행계획과 WHERE 절을 대조해 날짜 컬럼을 TO_CHAR로 감싼 조건이 원인임을 확인',
        },
        {
          lead: '연월 문자열 비교를 날짜 범위 조건으로 변경',
          detail: '하고, 날짜 컬럼을 인덱스 선두로 이동',
        },
      ],
      visualization: {
        kind: 'performance',
        before: 460,
        after: 3.4,
        context: '5분 간격 적재 · 월평균 12만 건 이상',
      },
      href: '/portfolio/#query-performance',
    },
  ],
  personalProjects: [
    {
      title: 'Twincle 북마크 피드 백엔드 개발',
      context: 'Twincle · 개인 프로젝트',
      hideOnResume: true,
      period: '2023.04 - 2023.10',
      role: '백엔드 파트장',
      resumeHighlight:
        '여러 검색 조건을 QueryDSL로 조합하고, 정렬 기준과 마지막 조회 값으로 다음 페이지를 불러오는 커서 API 설계·구현',
      portfolioSummary:
        '북마크 피드에서 검색 조건을 여러 개 선택한 뒤 스크롤하면 다음 결과를 불러오는 API를 만들었습니다. 선택된 조건만 QueryDSL로 조합하고, 정렬 기준과 마지막 조회 값을 커서로 넘겼습니다.',
      task:
        '백엔드 파트장으로 조건 조합과 커서 기반 페이지 조회 구조를 설계하고 구현했습니다.',
      highlights: [
        '검색 조건을 독립적인 QueryDSL predicate로 분리해 필요한 조건만 조합하도록 구성했습니다.',
        '정렬 기준과 마지막 조회 값을 커서로 사용해 다음 페이지를 조회하는 API를 구현했습니다.',
      ],
      result: '검색 조건을 독립적으로 조합하고 커서 기반으로 다음 페이지를 조회할 수 있게 했습니다.',
      visualization: {
        kind: 'cursor-query',
        conditions: '선택한 검색 조건',
        predicate: '조건별 QueryDSL Predicate',
        cursorParts: ['정렬 기준', '마지막 조회 값'],
        result: '다음 페이지 조회',
        constraints: [
          '여러 검색 조건을 조합해야 함',
          '무한 스크롤에서 다음 결과를 이어서 조회',
        ],
      },
      keywords: ['QueryDSL', 'Cursor Pagination', 'Spring Data JPA'],
      href: '/portfolio/#twincle',
    },
  ],
  skills: [
    {
      label: 'Backend',
      items: ['Java', 'Spring Boot', 'Spring Data JPA', 'QueryDSL', 'WebClient', 'Flyway'],
    },
    {
      label: 'Database',
      items: ['MariaDB', 'PostgreSQL'],
    },
    {
      label: 'Test',
      items: ['JUnit 5', 'Testcontainers', 'Spring REST Docs'],
    },
    {
      label: 'Infra',
      items: ['AWS S3', 'Docker', 'GitHub Actions'],
    },
    {
      label: 'Observability',
      items: ['OpenTelemetry Java Agent', 'OTLP'],
    },
  ],
} as const;
