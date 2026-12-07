import { EZIS_APM_ACTIVE_REQUEST_FLOW, EZIS_APM_CASE_ID, EZIS_APM_PERIOD, ODS_FULFILLMENT_PERIOD } from '@/data/portfolio';

export const RESUME = {
  name: '이태균',
  title: 'Java·Spring 백엔드 개발자',
  experienceLabel: '경력 3년+',
  // 사진 경로 (public 폴더 기준). 비워 두면 사진 칸을 표시하지 않음
  // 지금은 GitHub 프로필 이미지(정사각형). 증명사진으로 바꾸면 photoShape를 'portrait'(3:4)로 변경
  photo: '/images/profile.png' as string,
  photoShape: 'square' as 'square' | 'portrait',
  // PDF에도 사진을 넣을지. 격식 있는 곳에 제출할 때는 false로 두면 PDF에서만 빠짐
  photoInPdf: true as boolean,
  summary:
    '장애가 나도 데이터가 어긋나지 않게 하고, 느려지거나 멈춘 요청의 원인을 찾아내는 백엔드 개발자입니다. PortOne 결제의 장애 재처리 구조를 운영에 반영했습니다. EZIS APM의 OpenTelemetry 기반 재설계를 주도했고, 새 구조는 부하 테스트에서 초당 약 3,600개의 Span을 유실 없이 저장했습니다. 월 조회 쿼리는 약 7분 40초에서 3.4초로 줄였습니다.',
  introduction:
    '장애가 나도 데이터가 어긋나지 않게 하고, 느려지거나 멈춘 요청의 원인을 찾아내는 백엔드 개발자입니다. PG 승인 뒤 저장이 실패하거나 취소 응답이 유실돼도 결제 상태를 바로잡는 재처리 구조를 운영에 반영했습니다. 기존 APM은 OpenTelemetry 기반으로 재설계해 실행 중인 요청의 SQL과 스레드를 확인할 수 있게 했고, 부하 테스트에서 초당 약 3,600 Span을 유실 없이 저장했습니다. 실행계획을 분석해 월 조회 쿼리를 7분 40초에서 3.4초로 줄였습니다.',
  military: '육군 병장 만기 전역',
  contacts: [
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
        'EZIS APM의 OpenTelemetry 기반 재설계를 주도하고, 교정 운영 시스템(ODS)에서 결제 연동, 교정 공정 V2 전환, 출고·배송 풀필먼트 이전을 담당',
      // 담당 서비스 소개. 이력서 경력 칸과 포트폴리오의 서비스별 묶음 제목 아래에 표시
      services: [
        {
          name: 'EZIS APM',
          description:
            '위데이터랩이 개발 중인 온프레미스 APM 제품(납품 전). 고객사 개발팀과 운영팀이 처리량과 오류율, 느린 요청을 실시간으로 보고 장애 원인을 찾도록 지원',
        },
        {
          name: 'ODS',
          description:
            '고객사에 납품한 교정 운영 시스템. 병원이 결제로 포인트를 충전해 교정 장치를 주문하고, 관리자가 생산과 배송을 관리',
        },
      ],
      // description이 없는 항목은 이력서에 표시하지 않음. 결과 한 줄을 채우면 '그 외 기여'에 나타남
      additionalContributions: [
        {
          printKey: 'experience-0-contribution-ods-operations',
          title: 'ODS 운영 업무',
        },
        {
          printKey: 'experience-0-contribution-scrum',
          title: '팀에 데일리 스크럼 도입',
          description:
            '한 사람이 프로젝트를 2개 이상 맡아 일정 산정과 소통이 어려웠던 상황에서 제안. 진행 상황과 막힌 부분을 매일 공유해 함께 풀었고, 지금은 다른 프로젝트에서도 같은 방식을 이어가는 중',
        },
      ],
    },
    {
      company: '지오아이티',
      organization: '서비스사업부',
      role: '팀원',
      period: '2023.11 - 2025.08',
      description:
        'SI·SM 프로젝트의 백엔드 개발과 운영 유지보수 담당',
      highlights: [
        {
          lead: '고정 IP만 허용하는 외부 API를 연동',
          detail: '할 수 있도록 Spring Boot와 Netty로 프록시 통신 구조 구축',
          href: '/portfolio/#additional-work',
          // 결과가 없는 줄이라 핵심 PDF(프로젝트 상세 제외)에서는 빼고, 웹과 상세 PDF에만 표시
          pdfCore: false,
        },
      ],
      additionalContributions: [],
    },
  ],
  // 홈 '핵심 역량': 이력서 소개 순서(정합성 → 운영 진단 → 성능)와 대표 성과에 맞춤
  strengths: [
    {
      title: '데이터 정합성',
      description: '결제와 배송 연동에서 응답이 유실되거나 요청이 중복으로 와도 상태가 한 번만 반영되도록 재처리 구조를 운영에 반영했습니다.',
      detail: 'PortOne · GoodsFlow · MES',
    },
    {
      title: '운영 진단',
      description: '기존 APM을 OpenTelemetry 기반으로 재설계해, 실행 중인 요청이 어떤 SQL과 스레드에서 오래 걸리는지 볼 수 있게 했습니다. 부하 테스트에서는 초당 약 3,600개의 Span을 유실 없이 저장했습니다.',
      detail: 'OpenTelemetry Java Agent · OTLP',
    },
    {
      title: '쿼리 성능',
      description: '실행계획에서 조인마다 반복되는 전체 스캔을 찾아, 7분 40초 걸리던 월 조회 쿼리를 3.4초로 줄였습니다.',
      detail: 'MariaDB 실행계획 · 복합 인덱스',
    },
  ],
  projects: [
    {
      printKey: 'experience-0-project-0',
      company: '위데이터랩',
      period: '2026.03 - 2026.05',
      title: 'PortOne 결제 연동과 승인·취소 정합성 개선',
      careerHighlights: [
        {
          lead: 'PortOne(EasyPay, PayPal) 결제 연동과 장애 재처리 구조를 운영에 반영',
          detail: ' · 웹훅이 중복으로 와도 주문과 포인트는 한 번만 반영하고, 취소 응답이 유실되면 PG에서 취소 여부를 확인해 다시 요청하지 않고 확정',
        },
      ],
      resumeBullets: [
        {
          lead: '승인·취소 장애 재처리 구조를 운영 서비스에 반영',
          detail: ' · EasyPay 승인 웹훅을 먼저 저장해 처리가 중단돼도 다시 이어서 반영하고, 결제 행을 잠가 주문과 포인트 중복 반영 방지',
        },
        {
          lead: 'PayPal 취소 요청과 멱등 키를 호출 전에 저장',
          detail: '하고, 응답이 유실되면 PG에서 취소 여부부터 확인해 이미 취소된 건은 다시 요청하지 않고 확정',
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
          lead: '교정 공정 3종의 접수와 보증 규칙을 공정별 모델로 분리',
          detail: '하고, 기존 데이터를 새 모델로 이관한 뒤 쓰지 않는 V1 테이블 11개와 엔티티 18개 제거',
        },
      ],
      resumeBullets: [
        {
          lead: '기본 공정 한 곳에 쌓인 조건 분기를 공정별 V2 모델로 분리',
          detail: ' · 공정마다 다른 접수 조건, 보증 횟수, 상태 흐름을 각 모델과 API에서 관리',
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
      printKey: 'experience-0-project-1',
      company: '위데이터랩',
      period: ODS_FULFILLMENT_PERIOD,
      title: '출고·포장·배송 책임을 풀필먼트로 분리',
      careerHighlights: [
        {
          lead: '흩어져 있던 출고, 포장, 배송 처리를 풀필먼트 모듈로 이전',
          detail: '하면서 기존 API와 DB 스키마는 유지하고, MES 생산 시스템과 GoodsFlow 배송을 연동해 월 200건 이상 배송 처리',
        },
      ],
      resumeBullets: [
        {
          lead: '배송 상태는 풀필먼트가, 공정 완료 판단은 환자 공정이 맡도록 분리',
          detail: ' · MES 생산 완료부터 GoodsFlow 배송 완료까지 연동, 월 200건 이상 처리',
        },
        {
          lead: '기존 API와 DB 스키마를 유지한 채 이전',
          detail: ' · 대기 상태인 행만 갱신하게 해 같은 요청이 동시에 와도 후속 계획과 이력은 한 번만 생성',
        },
      ],
      visualization: {
        kind: 'fulfillment-map',
        caption: '풀필먼트와 환자 공정의 책임 경계',
        production: { name: 'ODS 생산계획', event: 'MES 생산 완료 반영 후 출고 요청' },
        shipment: { name: 'GoodsFlow · 외부 연동', event: '송장 요청 · 배송 웹훅' },
        stages: ['출고', '포장', '송장', '배송'],
        handoff: '생산계획 ID로 배송 결과 전달',
        completion: '필요한 장치의 배송과 보증 기간을 확인해 공정 완료 판단',
        constraint: '기존 API와 DB 스키마 유지',
      },
      href: '/portfolio/#external-integrations',
    },
    {
      printKey: 'experience-0-project-3',
      company: '위데이터랩',
      period: EZIS_APM_PERIOD,
      title: 'EZIS APM의 OpenTelemetry 기반 재설계와 진행 중 요청 진단',
      careerHighlights: [
        {
          lead: '기존 EZIS APM을 OpenTelemetry 기반으로 재설계 주도',
          detail: ' · 소규모 조직(백엔드 2명)에서 데이터 수집부터 조회까지의 구조를 설계하고, 실행 중인 요청의 SQL과 스레드를 보여주는 진단 기능을 구현해 사내 테스트 서버에서 동작 중',
        },
      ],
      resumeBullets: [
        {
          lead: '기존 APM을 OpenTelemetry 기반으로 재설계 주도',
          detail: ' · 소규모 조직(백엔드 2명)에서 직접 관리하던 HTTP와 JDBC 계측을 OpenTelemetry로 넘기고, 수집부터 조회까지의 구조 설계. 설계 기준 평균의 2.5배인 약 1,250 TPS 부하에서 초당 약 3,600 Span을 유실 없이 저장',
        },
        {
          lead: '요청이 끝나기 전에 실행 중인 SQL과 스레드를 확인하는 기능 개발',
          detail: ' · Agent 확장, 수신 서버 상태 갱신, 조회 API를 구현해 사내 테스트 서버에서 동작 중',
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
          detail: ' · 운영 DB 실행계획에서 원인을 찾아 조회 조건과 인덱스 컬럼 순서 조정',
        },
      ],
      resumeBullets: [
        {
          lead: '수백만 행 측정 테이블이 조인마다 전체 스캔되는 원인 진단',
          detail: ' · 날짜 컬럼을 TO_CHAR로 변환해 비교하는 조건이 인덱스 사용을 막고 있음을 실행계획으로 확인',
        },
        {
          lead: '연월 문자열 비교를 날짜 범위 조건으로 변경',
          detail: '하고, 기존 복합 인덱스에서 날짜 컬럼을 맨 앞으로 이동',
        },
      ],
      visualization: {
        kind: 'performance',
        before: 460,
        after: 3.4,
        context: '운영 DB 쿼리 실행 시간 · 5분 간격 적재 · 월평균 12만 건 이상',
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
        '북마크 피드에서 사용자가 여러 검색 조건을 조합하고 무한 스크롤로 결과를 더 불러와야 했습니다. 여러 검색 조건을 QueryDSL로 조합하고, 정렬 기준과 마지막 조회 값으로 다음 페이지를 불러오는 커서 API를 설계·구현했습니다.',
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
      items: ['Java', 'Spring Boot', 'Spring Data JPA', 'QueryDSL', 'WebClient', 'Flyway', 'JUnit'],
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
