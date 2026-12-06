import { EZIS_APM_ACTIVE_REQUEST_FLOW, EZIS_APM_CASE_ID, EZIS_APM_PERIOD, ODS_FULFILLMENT_PERIOD } from '@/data/portfolio';

export const RESUME = {
  name: '이태균',
  title: 'Java·Spring 백엔드 개발자',
  experienceLabel: '경력 3년+',
  summary:
    '결제 승인과 내부 저장의 불일치, 파트너별 상태 차이, 운영 데이터 이관처럼 정합성이 중요한 백엔드 문제를 해결해 왔습니다. 교정 공정 V2 전환과 EZIS APM 전체 아키텍처를 주도했고, 월 단위 조회를 약 460초에서 3.4초로 줄였습니다.',
  introduction:
    '중단된 결제 처리를 복구하고, 실행 중인 요청을 진단하는 백엔드를 개발해 왔습니다. 교정 운영 시스템(ODS)에서는 승인 웹훅과 취소 작업을 저장해 PG 상태를 대조한 뒤 재처리하는 흐름을 구현했습니다. EZIS APM에서는 요청 종료 전 SQL·스레드를 확인하도록 Agent 계측부터 운영 화면 조회까지 설계했습니다.',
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
        'EZIS APM 설계와 교정 운영 시스템(ODS)의 결제·공정·외부 연동 백엔드 개발 담당',
      additionalContributions: [
        {
          printKey: 'experience-0-contribution-ods-operations',
          title: 'ODS 운영 업무',
        },
        {
          printKey: 'experience-0-contribution-scrum',
          title: '팀에 스크럼 도입 제안',
        },
      ],
    },
    {
      company: '지오아이티',
      organization: '서비스사업부',
      role: '팀원',
      period: '2023.11 - 2025.08',
      description:
        'SI·SM 프로젝트의 백엔드 개발 및 운영·유지보수 담당',
      additionalContributions: [
        {
          printKey: 'experience-1-contribution-1',
          title: '운영 개선 과제 공유 대시보드 도입',
          description:
            '운영 회의에서 나온 개선안별 담당자와 진행 상태를 한곳에 기록해 협업 과정의 정보 누락을 줄임',
        },
      ],
    },
  ],
  strengths: [
    {
      title: '데이터 정합성',
      description: 'PG 승인·DB 저장 실패와 중복 이벤트가 결제 상태를 어긋나게 하지 않도록 경계를 설계합니다.',
      detail: '결제 검증 · 웹훅 · 상태 전이',
    },
    {
      title: '외부 시스템 연동',
      description: '요청 접수에서 끝내지 않고 웹훅·조회·콜백으로 실제 배송·생산 상태를 운영 흐름에 연결합니다.',
      detail: 'PortOne · GoodsFlow · MES',
    },
    {
      title: '도메인 모델링',
      description: '기존 데이터를 단계적으로 이전하면서 공정별 생명주기와 API 경계를 분리합니다.',
      detail: '추가 교정 공정 3종 V2 전환',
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
          lead: 'PortOne EasyPay·PayPal 결제 연동',
          detail: ' · 로컬에서 EasyPay 중복 웹훅의 주문·포인트 1회 반영과 PayPal 취소 응답 유실 뒤 추가 요청 없는 취소 확정을 검증',
        },
      ],
      resumeBullets: [
        {
          lead: 'EasyPay 승인 웹훅을 먼저 저장',
          detail: '해 중단 뒤 재처리하고, 결제 행 잠금으로 주문·포인트 중복 반영 방지',
        },
        {
          lead: 'PayPal 취소 작업·멱등 키를 미리 저장',
          detail: '하고, 응답 유실 시 PG에서 취소를 확인해 추가 요청 없이 확정',
        },
        {
          lead: '로컬 PG HTTP 스텁으로 실패 흐름 재현',
          detail: ' · 중복 웹훅과 취소 응답 유실 후 주문·포인트·취소 상태 검증',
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
          lead: '교정 공정 3종의 접수·보증 규칙을 공정별로 분리',
          detail: '하고, 기존 데이터를 V2로 이관한 뒤 미사용 V1 구조 제거',
        },
      ],
      resumeBullets: [
        {
          lead: '접수·보증·상태 전이를 공정별로 관리',
          detail: '하도록 기본 공정에 쌓인 조건 분기를 V2 모델과 API로 분리',
        },
        {
          lead: '기존 데이터를 V2 모델로 이관',
          detail: '한 뒤 미사용 V1 API·엔티티·테이블 제거',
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
          lead: '출고·포장·배송을 풀필먼트로 분리',
          detail: '하면서 기존 API·DB 스키마를 유지하고, MES 생산과 GoodsFlow 송장·배송 흐름 연동',
        },
        {
          lead: '연속 503 로컬 실험에서 외부 호출 20건 → 3건',
          detail: ' · GoodsFlow 출고지 조회에 Java로 구현한 서킷브레이커 적용',
          href: '/portfolio/#goodsflow-circuit-breaker',
        },
      ],
      resumeBullets: [
        {
          lead: '배송 상태 관리와 환자 공정의 완료 판단을 분리',
          detail: '하고, MES 생산과 GoodsFlow 송장·배송 흐름 연동',
        },
        {
          lead: '기존 API·DB 스키마 유지',
          detail: ' · 대기 상태인 행만 갱신해 동시 요청에도 후속 계획·이력 중복 생성 방지',
        },
        {
          lead: '로컬 실험에서 외부 호출 20건 → 3건',
          detail: ' · GoodsFlow 출고지 조회의 연속 503을 재현해 자체 서킷브레이커 적용',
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
      title: 'EZIS APM 설계 · 요청 종료 전 SQL·스레드 진단',
      careerHighlights: [
        {
          lead: 'EZIS APM 전체 아키텍처 설계 주도',
          detail: ' · 진행 중 요청의 SQL·스레드를 Agent에서 수집하고 운영 화면에서 조회하는 흐름 구현',
        },
      ],
      resumeBullets: [
        {
          lead: '전체 아키텍처 설계 주도',
          detail: ' · Agent 수집부터 Receiver 상태 갱신과 WAS 활성 요청 조회까지 직접 구현',
        },
        {
          lead: 'HTTP·JDBC 자동 계측을 OpenTelemetry로 전환',
          detail: '해 자체 계측 코드를 줄이고, EZIS 확장으로 요청 진단 구현',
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
          detail: ' · 운영 서비스의 실행계획을 근거로 날짜 범위 조건과 복합 인덱스 순서 조정',
        },
      ],
      resumeBullets: [
        {
          lead: '실행계획에서 Full Table Scan 확인',
          detail: ' · 월평균 12만 건 이상 적재되는 데이터에서 기존 인덱스 미사용 원인 진단',
        },
        {
          lead: 'TO_CHAR 연·월 비교를 날짜 범위로 전환',
          detail: '하고, 기존 복합 인덱스의 날짜 컬럼을 선두로 재배치',
        },
      ],
      visualization: {
        kind: 'performance',
        before: 460,
        after: 3.4,
        context: '운영 측정값 · 5분 간격 적재 · 월평균 12만 건 이상',
      },
      href: '/portfolio/#query-performance',
    },
  ],
  personalProjects: [
    {
      title: 'Twincle 북마크 피드 백엔드 개발',
      context: 'Twincle · 개인 프로젝트',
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
      items: ['MySQL', 'MariaDB', 'PostgreSQL'],
    },
    {
      label: 'Infra',
      items: ['AWS EC2', 'S3', 'Docker', 'GitHub Actions', 'OpenTelemetry'],
    },
  ],
} as const;
