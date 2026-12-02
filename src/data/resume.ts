import { EZIS_APM_ACTIVE_REQUEST_FLOW, EZIS_APM_CASE_ID } from '@/data/portfolio';

export const RESUME = {
  name: '이태균',
  title: '백엔드 개발자',
  experienceLabel: '3년차',
  summary:
    '결제 승인과 내부 저장의 불일치, 파트너별 상태 차이, 운영 데이터 이관처럼 정합성이 중요한 백엔드 문제를 해결해 왔습니다. 교정 공정 V2 전환과 EZIS APM 전체 아키텍처를 주도했고, 월 단위 조회를 약 460초에서 3.4초로 줄였습니다.',
  resumeSummary:
    'PG 승인 뒤 내부 저장이 실패하거나 웹훅이 겹쳐도 결제 정합성을 지키고, 배송·생산의 실제 상태를 ODS 운영 흐름에 연결해 왔습니다. 기존 데이터를 단계적으로 옮기며 교정 공정 3종을 V2로 전환하고 EZIS APM 전체 아키텍처를 설계했으며, 월 단위 대기질 조회를 약 460초에서 3.4초로 단축했습니다.',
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
      description:
        'PG 승인 후 내부 저장 실패·동시 웹훅에서도 결제 정합성을 지키는 경로를 설계하고, GoodsFlow·MES의 실제 배송·생산 상태를 ODS 운영 화면에 연결했습니다. 기존 데이터를 이관하며 교정 공정 3종을 V2로 전환했고, EZIS APM 전체 아키텍처 설계와 진행 중 요청 진단을 주도했습니다.',
      additionalContributions: [
        {
          title: '관리자·사용자 상담 흐름 통합',
          description:
            '뷰어별로 흩어진 채팅을 환자 단위로 통합해 상담 맥락을 이어볼 수 있게 하고, 권한·읽음·파일 첨부·검색 API를 구현했습니다.',
        },
        {
          title: '콘텐츠·알림 다국어 규칙 일원화',
          description:
            '언어별 콘텐츠 모델과 선택·대체 규칙을 마련해 이메일·SMS 알림과 운영 콘텐츠가 같은 언어 기준을 따르도록 했습니다.',
        },
        {
          title: '공정 조회·엑셀 추출 안정화',
          description:
            '불필요한 JPA 연관 조회를 프로젝션으로 줄이고, SXSSFWorkbook 스트리밍과 최대 행 검증으로 대량 공정 엑셀 추출의 메모리 사용을 제한했습니다.',
        },
      ],
    },
    {
      company: '지오아이티',
      organization: '서비스사업부',
      role: '팀원',
      period: '2023.11 - 2025.08',
      description:
        '월 단위 해양 대기질 조회를 같은 결과 기준 약 460초에서 3.4초로 줄였습니다. 고정 IP 허용 제약이 있는 외부 API 연동 경로를 구축하고, 운영 과제와 진행 상태를 공유하는 대시보드를 도입했습니다.',
      additionalContributions: [
        {
          title: '고정 IP 허용 제약 아래 외부 API 연동',
          description:
            '파트너의 IP 허용 목록을 충족하도록 Spring Boot·Netty 프록시 경로를 구성해 외부 API 요청을 연결했습니다.',
        },
        {
          title: '운영 과제·진행 상태 공유 대시보드 도입',
          description:
            '서비스 개선안과 담당·진행 상태를 한곳에서 기록·공유해 협업 중 현재 상황을 확인할 수 있게 했습니다.',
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
      company: '위데이터랩',
      period: '2026.03 - 2026.05',
      title: '승인 후 저장 실패·중복 웹훅에도 결제 정합성 유지',
      resumeHighlight:
        'PG 승인 뒤 ODS 저장이 실패하면 보상 취소를 요청하고, 검증 API·웹훅 동시 도착에는 멱등성·잠금으로 결제 상태의 중복 반영을 막았습니다.',
      visualization: {
        kind: 'payment-flow',
        transactionBoundary: '외부 PG 호출은 DB 트랜잭션 밖에서 수행하고, 내부 결제 상태 변경만 트랜잭션으로 묶었습니다.',
        scenarios: [
          {
            name: '승인 후 저장 실패',
            steps: ['PG 승인 성공', 'ODS 결제 저장 실패', 'PG에 보상 취소 요청'],
          },
          {
            name: '검증 요청과 웹훅 경합',
            steps: ['같은 결제 건으로 요청 도착', '결제 건 잠금 후 상태 재확인', '미반영이면 저장 · 반영됐으면 종료'],
          },
        ],
      },
      href: '/portfolio/#payment-consistency',
    },
    {
      company: '위데이터랩',
      period: '2025.09 - 현재',
      title: '요청 접수 이후 배송·생산 상태를 ODS에 연결',
      pdfCore: false,
      resumeHighlight:
        '요청 접수에서 끊기던 연동을 실제 상태 추적까지 이어 운영자가 ODS에서 배송·생산 진행 상황을 확인하게 했습니다. GoodsFlow 웹훅·추적 조회와 MES 단계 콜백을 연결했습니다.',
      visualization: {
        kind: 'integration-map',
        systems: [
          { name: 'GoodsFlow', request: '배송 등록 · 송장 발급', update: '웹훅·배송 추적 조회 → 배송 이력' },
          { name: 'MES', request: '생산계획 전송', update: '생산 단계 콜백 → 공정 상태' },
        ],
      },
      href: '/portfolio/#external-integrations',
    },
    {
      company: '위데이터랩',
      period: '2025.12 - 2026.10',
      title: '기존 데이터 이관과 함께 교정 공정 3종 V2 전환',
      resumeHighlight:
        '공정별 조건이 기본 흐름에 누적되지 않도록 3종의 V2 모델·API로 분리했습니다. 기존 데이터는 V1·V2 병행 후 단계적으로 옮기고 미사용 V1 구조를 제거했습니다.',
      visualization: {
        kind: 'process-model',
        before: '기본 공정 경로에 추가 공정 3종을 조건 분기로 처리',
        after: '기본 공정과 공정별 독립 V2 모델로 분리',
        migration: ['V1·V2 병행', '기존 데이터 단계별 이전', '미사용 V1 정리'],
      },
      href: '/portfolio/#process-modernization',
    },
    {
      company: '지오아이티',
      period: '2024.04',
      title: '해양 대기질 월 조회, 약 7분 40초 → 3.4초',
      resumeHighlight:
        '5분 간격으로 월평균 12만 건 이상 적재되는 해양 대기질 월 조회에서 Full Table Scan과 to_char 날짜 조건의 인덱스 미사용을 확인했습니다. 날짜 범위 조건으로 바꾸고 기존 복합 인덱스의 날짜 컬럼을 선두로 재배치해, 기록된 응답 시간을 459,532ms에서 3.4초로 줄였습니다.',
      resumeBullets: [
        '5분 간격으로 적재돼 월평균 12만 건 이상인 해양 대기질 데이터의 월 조회를 개선.',
        '실행계획에서 Full Table Scan을 확인하고, WHERE 절의 to_char(날짜 컬럼, ...) 조건으로 기존 날짜 인덱스가 사용되지 않는 원인을 진단.',
        '월 문자열 조건을 날짜 범위 검색으로 바꾸고 기존 복합 인덱스의 날짜 컬럼을 선두로 재배치해, 조회 시간을 459,532ms(약 7분 40초)에서 3.4초로 단축.',
      ],
      visualization: {
        kind: 'performance',
        before: 460,
        after: 3.4,
        context: '5분 간격 적재 · 월평균 12만 건 이상 · 459,532ms를 약 460초로 표시',
      },
      href: '/portfolio/#query-performance',
    },
    {
      company: '위데이터랩',
      period: '2026.11',
      title: 'EZIS APM 전체 아키텍처 설계 · 실시간 요청 진단',
      resumeHighlight:
        'APM 전체 수집·처리·저장·조회 구조를 설계해 구성요소 간 데이터 흐름을 정리했습니다. 완료 Span 전에도 진행 요청의 SQL·스레드 상태를 볼 수 있도록 Agent 확장·Receiver 처리·실시간 조회를 구현했습니다.',
      visualization: EZIS_APM_ACTIVE_REQUEST_FLOW,
      href: `/portfolio/#${EZIS_APM_CASE_ID}`,
    },
  ],
  personalProjects: [
    {
      title: 'Twincle 북마크 피드 백엔드 개발',
      context: 'Twincle · 개인 프로젝트',
      period: '2023.04 - 2023.10',
      role: '백엔드 파트장',
      resumeHighlight:
        '여러 검색 조건을 QueryDSL로 조합하고, 정렬 기준과 마지막 조회 값으로 다음 페이지를 불러오는 커서 API를 설계·구현했습니다.',
      situation:
        '북마크 피드에서 사용자가 여러 검색 조건을 조합하고 무한 스크롤로 결과를 더 불러와야 했습니다.',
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
