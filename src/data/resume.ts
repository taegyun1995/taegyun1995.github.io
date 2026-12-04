import { EZIS_APM_ACTIVE_REQUEST_FLOW, EZIS_APM_CASE_ID } from '@/data/portfolio';

export const RESUME = {
  name: '이태균',
  title: '백엔드 개발자',
  experienceLabel: '3년차',
  summary:
    '결제 승인과 내부 저장의 불일치, 파트너별 상태 차이, 운영 데이터 이관처럼 정합성이 중요한 백엔드 문제를 해결해 왔습니다. 교정 공정 V2 전환과 EZIS APM 전체 아키텍처를 주도했고, 월 단위 조회를 약 460초에서 3.4초로 줄였습니다.',
  resumeSummary:
    '운영 서비스의 결제 정합성과 데이터 이관을 담당하고, Java 애플리케이션의 진행 중 요청을 진단하는 APM 전체 아키텍처 설계 주도',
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
        '교정 운영 시스템(ODS)의 결제·공정·외부 연동 백엔드 개발과 EZIS APM 설계 담당',
      additionalContributions: [
        {
          printKey: 'experience-0-contribution-0',
          title: '관리자·사용자 상담 흐름 통합',
          description:
            '뷰어별로 흩어진 채팅을 환자 단위로 통합해 상담 이력을 이어서 볼 수 있도록 구성하고, 권한·읽음·파일 첨부·검색 API 구현',
        },
        {
          printKey: 'experience-0-contribution-1',
          title: '콘텐츠·알림 다국어 규칙 일원화',
          description:
            '언어별 콘텐츠 모델과 선택·대체 규칙을 마련해 이메일·SMS 알림과 운영 콘텐츠에 같은 언어 기준 적용',
        },
        {
          printKey: 'experience-0-contribution-2',
          title: '공정 조회·엑셀 추출 안정화',
          description:
            '프로젝션으로 불필요한 JPA 연관 조회를 줄이고, SXSSFWorkbook 스트리밍과 최대 행 검증으로 대량 공정 엑셀 추출의 메모리 사용 제한',
        },
      ],
    },
    {
      company: '지오아이티',
      organization: '서비스사업부',
      role: '팀원',
      period: '2023.11 - 2025.08',
      description:
        '해양 대기질 데이터 조회를 비롯한 운영 서비스 백엔드 개발·개선',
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
      resumeBullets: [
        'EasyPay V1·PayPal V2 승인 검증·웹훅 연동과 PG 승인 후 저장 실패에 대한 보상 취소 구현',
        '승인·취소 복구 구현 및 검증 · 결제 행 잠금으로 중복 반영 방지, PG 조회와 멱등 키로 취소 재처리',
      ],
      visualization: {
        kind: 'payment-flow',
        caption: '승인 처리 중단과 취소 응답 유실의 복구 흐름',
        transactionBoundary: 'PG 호출은 DB 트랜잭션 밖에서 수행 · PayPal 멱등 키 보장 기간이 지나면 조회로 대조',
        scenarios: [
          {
            name: 'EasyPay 승인 처리 중단',
            steps: ['승인 웹훅 저장', '중단 후 PG 조회로 재개', '주문·적립·이벤트 완료 함께 커밋'],
          },
          {
            name: 'PayPal V2 관리자 취소 응답 유실',
            steps: ['취소 작업·멱등 키·본문 저장', '취소 POST 응답 유실', 'PG 결제·취소 내역 조회'],
            outcomes: [
              { condition: '전체 취소 확인', action: '추가 POST 없이 결제·주문 상품 확정' },
              { condition: '승인 · 재요청 조건 충족', action: '같은 멱등 키·본문으로 재요청' },
              { condition: '결과 미확정', action: '작업을 남기고 PG 재조회' },
            ],
          },
        ],
      },
      href: '/portfolio/#payment-consistency',
    },
    {
      printKey: 'experience-0-project-1',
      company: '위데이터랩',
      period: '2025.09 - 현재',
      title: '출고·포장·배송 책임을 풀필먼트로 분리',
      resumeBullets: [
        'MES 생산 완료와 GoodsFlow 송장·배송 상태를 ODS에 연결하고, 출고·포장·배송의 저장·조회를 풀필먼트로 분리',
        '기존 API·DB 스키마를 유지하고, 대기 상태를 조건으로 갱신해 동시 출고·포장 요청의 계획·이력 중복 생성 방지',
      ],
      visualization: {
        kind: 'process-model',
        caption: '출고·배송 상태와 환자 공정 완료 판단 분리',
        before: '공정과 배송 코드에 출고·포장·송장·배송 처리 분산',
        after: '풀필먼트가 출고·배송을 관리하고 환자 공정이 완료 여부 판단',
        stepsLabel: '업무 흐름',
        steps: ['MES 생산 완료·출고 요청', '포장 완료·송장 발급', 'GoodsFlow 배송 상태 반영'],
      },
      href: '/portfolio/#external-integrations',
    },
    {
      printKey: 'experience-0-project-3',
      company: '위데이터랩',
      period: '2026.11',
      title: 'EZIS APM 전체 아키텍처 설계 주도',
      resumeBullets: [
        'Agent에서 부모 Span으로 JDBC 호출을 요청에 연결하고 Receiver 상태 처리·WAS 조회를 구현해 종료 전 SQL·스레드 상태 확인',
        '자체 HTTP·JDBC 계측을 OpenTelemetry Java Agent로 전환해 소규모 팀이 직접 관리하는 계측 코드 범위 축소',
      ],
      visualization: EZIS_APM_ACTIVE_REQUEST_FLOW,
      href: `/portfolio/#${EZIS_APM_CASE_ID}`,
    },
    {
      printKey: 'experience-0-project-2',
      company: '위데이터랩',
      period: '2025.12 - 2026.10',
      title: '교정 공정 3종의 접수·보증 규칙을 V2로 분리',
      pdfCore: false,
      resumeBullets: [
        '기본 공정에 쌓인 접수·보증·상태 분기를 공정별 V2 모델과 API로 분리',
        '기존 데이터를 V2 모델로 이관하고 미사용 V1 API·엔티티·테이블 정리',
      ],
      visualization: {
        kind: 'process-model',
        caption: '공통 경로의 조건 분기를 공정별 모델로 전환',
        before: '기본 공정 경로에 추가 공정 3종을 조건 분기로 처리',
        after: '기본 공정과 공정별 독립 V2 모델로 분리',
        stepsLabel: '데이터 이전 순서',
        steps: ['공정별 V2 모델 구현', '기존 데이터 이관', '미사용 V1 정리'],
      },
      href: '/portfolio/#process-modernization',
    },
    {
      printKey: 'experience-1-project-0',
      company: '지오아이티',
      period: '2024.04',
      title: '해양 대기질 월 조회 약 7분 40초 → 3.4초',
      resumeBullets: [
        '월평균 12만 건 이상 적재되는 데이터의 조회 실행계획에서 Full Table Scan과 복합 인덱스 미사용 확인',
        'TO_CHAR 조건을 날짜 범위로 바꾸고 기존 복합 인덱스의 날짜 컬럼을 선두로 옮겨 같은 결과 기준으로 조회 시간 단축',
      ],
      visualization: {
        kind: 'performance',
        before: 460,
        after: 3.4,
        context: '5분 간격 적재 · 월평균 12만 건 이상 · 459,532ms를 약 460초로 표시',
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
      items: ['Java', 'Spring Boot', 'Spring Data JPA', 'QueryDSL', 'WebClient', 'Flyway'],
    },
    {
      label: 'Database',
      items: ['MySQL', 'MariaDB', 'PostgreSQL'],
    },
    {
      label: 'Test / Library',
      items: ['JUnit', 'Mockito', 'REST Docs'],
    },
    {
      label: 'Infra / Delivery',
      items: ['AWS EC2', 'S3', 'Docker', 'GitHub Actions', 'OpenTelemetry'],
    },
  ],
} as const;
