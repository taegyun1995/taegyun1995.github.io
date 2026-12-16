import { EZIS_APM_ACTIVE_REQUEST_FLOW, EZIS_APM_CASE_ID, EZIS_APM_PERIOD, ODS_FULFILLMENT_PERIOD } from '@/data/portfolio';

export const RESUME = {
  name: '이태균',
  title: '프로덕트 엔지니어',
  experienceLabel: '경력 3년+',
  introduction:
    'Java와 Spring으로 병원의 교정 장치 주문 시스템과 애플리케이션 모니터링 제품을 개발해 왔습니다. 결제사와 연동해 주문 상태를 맞추는 로직을 구현하고, 모니터링 데이터 수집과 운영 DB 조회에서 병목을 찾아 개선했습니다.',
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
        'EZIS APM의 Agent와 서버, ODS 백엔드 개발을 병행',
      // 담당 서비스 소개. 이력서 경력 칸과 포트폴리오의 서비스별 묶음 제목 아래에 표시
      services: [
        {
          name: 'EZIS APM',
          description:
            '고객사의 개발팀과 운영팀이 느린 요청과 오류를 추적하는 온프레미스 APM 제품',
        },
        {
          name: 'ODS',
          description:
            '병원의 치아 교정 장치 주문부터 관리자의 생산과 배송 처리까지 지원하는 시스템',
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
        '해양 대기질 측정 시스템과 마리나 예약 시스템의 백엔드 개발 및 운영 유지보수(SI, SM)',
      additionalContributions: [],
    },
  ],
  strengths: [
    {
      title: '정합성·동시성',
      description: 'EasyPay 승인 웹훅 처리 시 결제 행을 잠근 뒤 상태를 확인했습니다. PG 스텁 통합 테스트에서 같은 웹훅을 다시 보내도 주문과 포인트가 한 번만 반영됐습니다.',
      detail: 'PortOne · 결제 웹훅 · 비관적 락',
    },
    {
      title: '처리율 제한',
      description: 'APM 상세 수집은 3초마다 기본 30건까지 수행하고, 앞선 전송이 끝나지 않았으면 해당 주기를 건너뛰도록 했습니다.',
      detail: 'OpenTelemetry Java Agent · 샘플링',
    },
    {
      title: '성능 개선',
      description: '날짜 조건과 복합 인덱스의 컬럼 순서를 바꿔 운영 DB의 월 조회를 약 7분 40초에서 3.4초로 줄였습니다.',
      detail: 'MariaDB 실행계획 · 복합 인덱스',
    },
  ],
  focusAreas: [
    {
      title: 'PG 결제 연동',
      description: 'PortOne으로 EasyPay·PayPal 승인·취소를 연동하고 금액·서명 검증과 실패 보상 흐름을 구현했습니다.',
    },
    {
      title: '정합성·동시성',
      description: '결제 행에 비관적 락과 상태 재확인을 적용하고, PG 스텁 통합 테스트에서 중복 승인에도 주문·포인트가 한 번만 반영됨을 확인했습니다.',
    },
    {
      title: '부하 제어·안정성',
      description: '진행 요청 상세 수집량은 3초마다 최대 30건으로 제한했습니다. 1,000 TPS·15분 시험에서 APM Receiver·Queue 폐기 0건을 확인했습니다.',
    },
    {
      title: 'DB 조회 성능',
      description: '실행계획으로 원인을 찾아 날짜 범위 조건·복합 인덱스를 적용하고, 월 조회를 약 7분 40초에서 3.4초로 줄였습니다.',
    },
  ],
  projects: [
    {
      printKey: 'experience-0-project-0',
      company: '위데이터랩',
      period: '2026.03 - 2026.05',
      title: '결제 승인 웹훅이 겹쳐도 주문과 포인트는 한 번만 반영',
      careerHighlights: [
        {
          lead: 'EasyPay·PayPal 승인·취소 연동',
          detail: ' · 승인 웹훅이 겹쳐도 주문·포인트는 한 번만 반영',
        },
      ],
      resumeBullets: [
        {
          lead: '후속 동시 요청 테스트에서 포인트 적립 1건 확인',
          detail: '. 결제 행을 잠근 뒤 상태를 다시 읽고, 결제·주문·포인트를 함께 커밋',
        },
        {
          lead: 'PortOne으로 EasyPay·PayPal 승인·취소 연동',
          detail: '. 승인 금액 대조, PayPal 웹훅 서명 검증, 저장 실패 시 보상 취소',
        },
      ],
      visualization: {
        kind: 'payment-flow',
        caption: '후속 개발에서 검증한 승인·취소 복구 흐름',
        transactionBoundary: 'PayPal 취소는 작업 저장 → 트랜잭션 밖에서 PG 호출 → 확인된 결과를 DB에 반영',
        scenarios: [
          {
            name: 'EasyPay 승인 처리 중단',
            steps: ['승인 웹훅 저장', '중단 후 PG 승인 대조', '주문, 적립, 웹훅 완료 함께 커밋'],
          },
          {
            name: 'PayPal 관리자 취소 응답 유실',
            steps: ['취소 작업, 멱등 키, 본문 저장', '취소 응답 유실', 'PG 결제 및 취소 내역 조회'],
            outcomes: [
              { condition: '전체 취소 확인', action: '추가 요청 없이 내부 취소 확정', confirmed: true },
              { condition: '재시도 가능한 승인 상태', action: '같은 멱등 키와 본문으로 재요청' },
              { condition: '상태 확정 불가', action: '미완료 상태로 남기고 PG 재조회' },
            ],
          },
        ],
      },
      href: '/portfolio/#payment-consistency',
    },
    {
      printKey: 'experience-0-project-4',
      company: '위데이터랩',
      period: '2026.06 - 2026.08',
      title: '12개 도메인을 Modular Monolith로 전환',
      careerHighlights: [
        {
          lead: '12개 도메인을 Modular Monolith로 이전',
          detail: ' · API URL과 DB 구조 유지, 전체 빌드·테스트로 검증',
        },
      ],
      resumeBullets: [
        {
          lead: '12개 도메인을 이전하고 기존 패키지 참조 0건 확인',
          detail: '. API URL과 DB 구조를 유지하면서 전체 빌드·테스트로 검증',
        },
        {
          lead: 'file 도메인의 라인 커버리지 43% → 89.5%',
          detail: '. AI 에이전트 스킬로 도메인 의존성을 분석하고, 코드 이전 과정에서 테스트를 보강',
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
      title: 'MES·GoodsFlow 연동으로 출고부터 배송 완료까지의 공정 구축',
      pdfCore: false,
      careerHighlights: [
        {
          lead: '생산 완료부터 출고·포장·배송까지 공정 연결',
          detail: ' · MES·GoodsFlow 연동과 묶음 배송 구현',
        },
      ],
      resumeBullets: [
        {
          lead: '여러 품목을 배송 한 건으로 묶고 송장 주소를 등록 시점 값으로 고정',
          detail: '. 이후 병의원 주소가 바뀌어도 이미 나간 배송 건의 주소는 유지',
        },
        {
          lead: '생산 완료부터 배송 완료까지 ODS에서 처리',
          detail: '. 생산 상태는 MES에서, 배송 상태는 GoodsFlow 웹훅으로 받아 반영',
        },
      ],
      visualization: {
        kind: 'fulfillment-map',
        caption: '생산 완료부터 배송 완료까지의 흐름',
        production: { name: 'ODS 생산계획', event: 'MES 생산 완료 반영 후 출고 요청' },
        shipment: { name: 'GoodsFlow · 외부 연동', event: '송장 요청과 배송 웹훅' },
        stages: ['출고', '포장', '송장', '배송'],
        handoff: '배송 결과를 생산계획 단위로 공정에 전달',
        completion: '배송이 끝나면 공정 단계와 이력을 갱신',
        constraint: '포장 완료 시 품목을 배송 한 건으로 묶고, 송장 주소는 등록 시점 값으로 고정',
      },
      href: '/portfolio/#external-integrations',
    },
    {
      printKey: 'experience-0-project-2',
      company: '위데이터랩',
      period: '2025.12 - 2026.10',
      title: '교정 공정 3종의 접수와 보증 규칙을 공정별 모델로 설계',
      pdfCore: false,
      careerHighlights: [
        {
          lead: '추가 교정 공정 3종의 접수·보증 규칙 분리',
          detail: ' · 운영 데이터 이관 후 미사용 테이블 11개 정리',
        },
      ],
      resumeBullets: [
        {
          lead: '이관 후 미사용 V1 테이블 11개와 엔티티 18개 정리',
          detail: '. 재실행해도 결과가 같은 14단계 SQL로 운영 데이터를 옮긴 뒤 관련 API도 제거',
        },
        {
          lead: '추가 교정 공정 3종의 규칙을 공정별 모델로 분리',
          detail: '. 접수 조건, 보증 횟수, 상태 흐름을 각 공정의 API와 모델에서 관리',
        },
      ],
      visualization: {
        kind: 'process-model',
        caption: '접수와 보증 규칙을 공정별 모델로 이동',
        before: { title: '기본 공정에 조건 분기 집중', detail: '한 경로에서 추가 공정 3종의 접수와 보증 규칙 처리' },
        after: { title: '추가 공정 3종에 독립 모델 적용', detail: '공정별로 접수 조건, 보증 규칙, 상태 전이 관리' },
        stepsLabel: '데이터 이전 순서',
        steps: ['공정별 V2 모델 구현', '기존 데이터 이관', '미사용 V1 정리'],
      },
      href: '/portfolio/#process-modernization',
    },
    {
      printKey: 'experience-0-project-3',
      company: '위데이터랩',
      period: EZIS_APM_PERIOD,
      title: 'EZIS APM 진행 중 요청 진단과 수집 병목 개선',
      careerHighlights: [
        {
          lead: 'APM 수신 병목 개선 후 수집 서버 내 데이터 폐기 0건',
          detail: ' · 사내 부하 테스트에서 1,000 TPS로 15분간 확인',
        },
      ],
      resumeBullets: [
        {
          lead: '1,000 TPS 사내 시험에서 15분간 Receiver·Queue 폐기 0건',
          detail: '. Queue 수신을 2ms 폴링에서 연결별 대기로 변경',
        },
        {
          lead: '진행 중 요청의 SQL과 스레드 상세 조회 구현',
          detail: '. 3초 이상 걸린 요청을 3초마다 기본 30건까지 수집. 전송이 끝나지 않은 주기는 건너뜀',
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
          lead: '해양 대기질 월 조회 약 7분 40초 → 3.4초',
          detail: ' · 운영 DB 실측',
        },
      ],
      resumeBullets: [
        {
          lead: '재현 시험에서 평균 읽은 행 4,419,072 → 120,960',
          detail: '. 날짜 범위 조건을 적용하고 복합 인덱스의 선두 컬럼을 날짜로 변경',
        },
        {
          lead: '실행계획으로 측정 테이블의 전체 스캔 원인 확인',
          detail: '. TO_CHAR로 날짜를 변환해 비교하면서 인덱스의 날짜 범위를 활용하지 못했음',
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
      label: 'Infra',
      items: ['AWS S3', 'Docker', 'GitHub Actions'],
    },
    {
      label: 'Observability',
      items: ['OpenTelemetry Java Agent', 'OTLP'],
    },
  ],
} as const;
