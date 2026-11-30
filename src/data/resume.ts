import { EZIS_APM_ACTIVE_REQUEST_FLOW, EZIS_APM_CASE_ID } from '@/data/portfolio';

export const RESUME = {
  name: '이태균',
  title: '백엔드 개발자',
  experienceLabel: '3년차',
  summary:
    'Java/Spring 기반 B2B 플랫폼에서 PG 결제 정합성, 물류·생산 시스템 연동, 환자 공정 V2 전환을 담당해 왔습니다. 외부 시스템 상태와 내부 업무 흐름이 어긋나지 않도록 데이터와 도메인 경계를 설계하고 검증합니다.',
  resumeSummary:
    'Java로 글로벌 치과 교정 플랫폼과 OpenTelemetry 기반 APM의 백엔드를 개발했습니다. 교정 플랫폼에서는 결제 실패 처리와 공정 모델 전환을, APM에서는 진행 중 요청의 수집·조회 설계를 맡았습니다.',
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
        '글로벌 치과 교정 플랫폼 ODS에서 결제·물류·생산 연동과 환자 공정을 개발했습니다. EZIS APM에서는 진행 중 요청의 수집·조회 흐름을 설계하고 Java Agent 확장과 수신 처리를 구현했습니다.',
      additionalContributions: [
        {
          title: '관리자·사용자 통합 채팅 API',
          description:
            '채팅방 생성·검색·목록, 메시지 전송·조회, 읽음 처리, 파일 첨부와 권한 검증을 구현하고 뷰어 채팅을 환자 단위로 통합했습니다.',
        },
        {
          title: '콘텐츠·알림 다국어 기반',
          description:
            '언어별 콘텐츠 모델과 언어 선택·대체 규칙을 구현하고 이메일·SMS 알림 및 주요 운영 콘텐츠에 다국어 기준을 적용했습니다.',
        },
        {
          title: '조회·운영 도구 경량화',
          description:
            'JPA 오버페치 경로를 프로젝션 기반 조회로 바꾸고 SXSSFWorkbook 스트리밍, 다국어 헤더와 최대 행 검증을 적용해 공정 현황 엑셀 다운로드를 안정화했습니다.',
        },
      ],
    },
    {
      company: '지오아이티',
      organization: '서비스사업부',
      role: '팀원',
      period: '2023.11 - 2025.08',
      description:
        'B2B·B2G 운영 서비스의 유지보수와 신규 기능 개발을 담당하며 데이터베이스와 외부 연동 문제를 개선했습니다.',
      additionalContributions: [
        {
          title: '고정 IP 제약 외부 API 연동',
          description:
            '고정 IP 허용 정책에 대응하기 위해 Spring Boot와 Netty 기반 프록시 통신 구조를 구축했습니다.',
        },
        {
          title: '운영 회의록 대시보드 도입',
          description:
            '서비스 개선안과 진행 상태를 기록·공유하는 대시보드를 도입해 협업 과정의 정보 누락을 줄였습니다.',
        },
      ],
    },
  ],
  strengths: [
    {
      title: '데이터 정합성',
      description: '트랜잭션 경계, 동시성 제어, 멱등성을 함께 설계합니다.',
      detail: '결제 검증 · 웹훅 · 상태 전이',
    },
    {
      title: '외부 시스템 연동',
      description: '파트너별 API와 상태 규격을 ODS 업무 흐름에 맞게 연결합니다.',
      detail: 'PortOne · GoodsFlow · MES',
    },
    {
      title: '도메인 모델링',
      description: '공정별 생명주기와 API·데이터 경계를 분리합니다.',
      detail: '추가 교정 공정 3종 V2 전환',
    },
  ],
  projects: [
    {
      company: '위데이터랩',
      period: '2026.03 - 2026.05',
      title: '결제 승인 후 저장 실패와 중복 웹훅 대응',
      resumeHighlight:
        'PortOne EasyPay·PayPal 결제를 연동했습니다. 승인 후 저장 실패에는 PG 보상 취소를 적용하고, 검증 요청과 웹훅이 같은 결제를 동시에 처리하면 잠금과 상태 재확인으로 중복 반영을 막았습니다.',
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
      title: 'GoodsFlow·MES 배송·생산 상태 연동',
      pdfCore: false,
      resumeHighlight:
        'GoodsFlow 웹훅·배송 추적 조회와 MES 상태 콜백을 연동해 요청 접수 이후의 배송·생산 진행 상태를 ODS 운영 화면에 반영했습니다.',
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
      title: '추가 교정 공정 3종을 독립 모델로 전환',
      resumeHighlight:
        '기본 공정에 쌓여 있던 분기를 공정별 V2 모델과 API로 옮겼습니다. 기존 데이터를 단계적으로 이전하고 사용이 끝난 V1 API와 테이블을 정리했습니다.',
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
      period: '2024.04 - 2024.05',
      title: '해양 대기질 월 단위 조회 성능 개선',
      resumeHighlight:
        '실행 계획에서 전체 테이블 스캔을 확인했습니다. 조회 결과를 유지하면서 날짜 함수 조건을 범위 검색으로 바꾸고 날짜를 복합 인덱스의 첫 컬럼으로 옮겼습니다.',
      visualization: {
        kind: 'performance',
        before: 460,
        after: 3.4,
        context: '같은 월 범위와 데이터 건수로 비교 · 월평균 12만 건 이상',
      },
      href: '/portfolio/#query-performance',
    },
    {
      company: '위데이터랩',
      period: '2026.11',
      title: 'EZIS APM 전체 아키텍처 설계 · 실시간 요청 진단',
      resumeHighlight:
        'Agent부터 Receiver·Queue·WAS·PostgreSQL까지 전체 수집·처리·저장·조회 구조를 설계했습니다. OpenTelemetry Java Agent 확장과 Receiver의 진행 요청 처리, 실시간 목록·상세 조회를 구현했습니다.',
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
