import { EZIS_APM_ACTIVE_REQUEST_FLOW, EZIS_APM_CASE_ID, EZIS_APM_PERIOD, ODS_FULFILLMENT_PERIOD } from '@/data/portfolio';

export const RESUME = {
  name: '이태균',
  title: '백엔드 개발자',
  experienceLabel: '경력 3년+',
  introduction:
    'Java·Spring으로 치과 교정 장치 주문·결제와 APM 백엔드를 개발합니다. 결제에서는 승인 웹훅이 겹쳐도 주문과 포인트가 한 번만 반영되게 했고, APM에서는 사내 1,000 TPS 부하 테스트에서 수집 데이터 폐기를 0건으로 낮췄습니다. 이전 회사에서는 운영 DB의 월 조회를 약 7분 40초에서 3.4초로 줄였습니다.',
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
      description:
        'EZIS APM Java Agent·서버와 ODS 백엔드 개발',
      // 담당 서비스 소개. 이력서 경력 칸과 포트폴리오의 서비스별 묶음 제목 아래에 표시
      services: [
        {
          name: 'EZIS APM',
          description:
            '느린 요청과 오류를 추적하는 온프레미스 APM의 Java Agent와 서버 개발',
        },
        {
          name: 'ODS',
          description:
            '치과 교정 장치의 주문·결제, 생산·배송 백엔드 개발',
        },
      ],
      // description이 없는 항목은 이력서에 표시하지 않음. 결과 한 줄을 채우면 '그 외 기여'에 나타남
      additionalContributions: [
        {
          printKey: 'experience-0-contribution-ods-operations',
          title: 'ODS 운영 업무',
          description: 'STL 원본 파일을 CloudFront 서명 URL로 전달하도록 변경',
        },
      ],
    },
    {
      company: '지오아이티',
      organization: '서비스사업부',
      role: '팀원',
      period: '2023.11 - 2025.08',
      description:
        '해양 대기질 측정, 마리나 예약 시스템의 백엔드 개발과 운영',
      additionalContributions: [],
    },
  ],
  strengths: [
    {
      title: '정합성·동시성',
      description: 'EasyPay 승인 웹훅 처리 시 결제 행을 잠근 뒤 상태를 확인했습니다. PG 스텁 통합 테스트에서 같은 결제의 승인 요청 두 건을 동시에 보내도 주문과 포인트가 한 번만 반영됐습니다.',
      detail: 'PortOne · 결제 웹훅 · 비관적 락',
    },
    {
      title: '처리율 제한',
      description: 'APM Agent가 진행 중인 요청의 상세를 3초마다 기본 30건까지만 보내고, 앞선 전송이 끝나지 않았으면 그 주기를 건너뛰게 해 대상 JVM의 부담을 제한했습니다.',
      detail: 'OpenTelemetry Java Agent · 샘플링',
    },
    {
      title: '성능 개선',
      description: '날짜 조건과 복합 인덱스의 컬럼 순서를 바꿔 운영 DB의 월 조회를 약 7분 40초에서 3.4초로 줄였습니다.',
      detail: 'MariaDB 실행계획 · 복합 인덱스',
    },
  ],
  projects: [
    {
      printKey: 'experience-0-project-0',
      company: '위데이터랩',
      service: 'ODS',
      period: '2026.03 - 2026.05',
      title: '승인 웹훅이 겹쳐도 주문·포인트는 한 번만 반영',
      careerHighlights: [
        {
          lead: 'EasyPay·PayPal 결제 연동과 중복 반영 방지',
          detail: ' · 결제 행을 잠그고 상태를 재확인해 주문과 포인트를 한 번만 반영',
        },
      ],
      resumeBullets: [
        {
          lead: '결제 행 비관적 락과 상태 재확인으로 중복 승인과 승인·취소 경합 제어',
          detail: '. 결제·주문·포인트는 함께 커밋. PG 스텁 통합 테스트에서 같은 결제의 승인 요청 2건을 동시에 보내 주문 확정과 포인트 적립이 각 1건임을 확인',
        },
        {
          lead: 'PortOne으로 EasyPay·PayPal 승인과 취소 연동',
          detail: '. 승인 금액 대조, PayPal 웹훅 서명 검증, 주문 저장 실패 시 보상 취소',
        },
      ],
      visualization: {
        kind: 'payment-flow',
        caption: '운영 중인 승인 웹훅 처리 흐름',
        transactionBoundary: 'PG 조회와 승인 취소는 트랜잭션 밖에서 호출하고, 락은 상태 확인과 저장에만 사용',
        scenarios: [
          {
            name: '승인 웹훅 수신',
            steps: ['PG에서 승인 내역 조회', '결제 행 잠금', '최신 상태와 금액 확인'],
            outcomesLabel: '확인 결과에 따른 처리',
            outcomes: [
              { condition: '이미 결제 완료', action: '중복 요청으로 보고 반영 없이 종료', confirmed: true },
              { condition: '금액 불일치', action: '상태를 바꾸지 않고 PG 승인 취소' },
              { condition: '확인 통과', action: '결제 상태, 주문, 포인트 함께 커밋' },
            ],
          },
          {
            name: '주문·포인트 반영 중 오류',
            steps: ['DB 변경 롤백', 'PG에 승인 취소 요청', '실패 시 PG 재조회 후 재요청'],
          },
        ],
      },
      href: '/portfolio/#payment-consistency',
    },
    {
      printKey: 'experience-0-project-4',
      company: '위데이터랩',
      service: 'ODS',
      period: '2026.06 - 2026.08',
      title: 'AI 에이전트 스킬로 12개 도메인을 도메인별 패키지로 이전',
      careerHighlights: [
        {
          lead: 'ODS의 12개 도메인을 도메인별 패키지로 이전',
          detail: ' · API URL과 DB 구조를 유지하고 전체 빌드·테스트로 검증',
        },
      ],
      resumeBullets: [
        {
          lead: '의존성 분석은 읽기 전용 서브 에이전트 7개가 병렬로, 파일 이동과 PR은 사람이 승인',
          detail: '. 스킬을 만들며 옮긴 첫 도메인은 4일, 이후에는 하루에 끝낸 도메인도 있음',
        },
        {
          lead: 'API URL과 DB 구조는 그대로 두고 전체 빌드·테스트로 검증',
          detail: '. file 도메인 라인 커버리지 43% → 89.5%',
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
      service: 'ODS',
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
      service: 'ODS',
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
          detail: '. 운영 덤프로 미리 검증한 14단계 SQL로 운영 데이터를 옮긴 뒤 관련 API도 제거',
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
        stepsLabel: '데이터 이관 순서',
        steps: ['공정별 V2 모델 구현', '기존 데이터 이관', '미사용 V1 정리'],
      },
      href: '/portfolio/#process-modernization',
    },
    {
      printKey: 'experience-0-project-3',
      company: '위데이터랩',
      service: 'EZIS APM',
      period: EZIS_APM_PERIOD,
      title: '느린 요청이 끝나기 전에 SQL·스레드 스택 조회',
      careerHighlights: [
        {
          lead: '느린 요청의 SQL·스레드 스택을 요청이 끝나기 전에 조회',
          detail: ' · 사내 1,000 TPS 부하 테스트에서 15분간 수집 데이터 폐기 0건',
        },
      ],
      resumeBullets: [
        {
          lead: 'OpenTelemetry Java Agent를 확장해 3초 이상 진행 중인 요청의 SQL·스레드 스택 수집',
          detail: '. 대상 JVM 부담을 줄이려 3초 주기로 기본 30건까지만 보내고, 이전 전송이 끝나지 않았으면 그 주기는 생략',
        },
        {
          lead: '사내 1,000 TPS 부하 테스트에서 15분간 수집 데이터 폐기 0건',
          detail: '. APM 서버의 내부 TCP 수신을 2ms 폴링에서 연결별 블로킹 대기로 변경. 변경 전에는 약 31초 만에 49,428건 폐기',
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
          lead: '날짜 범위 조회로 전체 스캔 제거',
          detail: '. TO_CHAR 비교를 날짜 범위 조건으로 바꾸고 복합 인덱스 첫 컬럼을 날짜로 조정',
        },
        {
          lead: '재현 테스트에서 읽은 행 4,419,072 → 120,960',
          detail: '. 3년치 테스트 데이터로 실행계획 비교, 조회 시간은 운영 DB 실측',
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
      label: '백엔드',
      items: ['Java', 'Spring Boot', 'Spring Data JPA', 'QueryDSL', 'WebClient', 'Flyway'],
    },
    {
      label: '데이터베이스',
      items: ['MariaDB', 'PostgreSQL'],
    },
    {
      label: '관측성',
      items: ['OpenTelemetry Java Agent', 'OTLP'],
    },
    {
      label: '인프라',
      items: ['AWS(S3, CloudFront)', 'Docker'],
    },
  ],
} as const;
