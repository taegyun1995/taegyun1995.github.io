import { EZIS_APM_CASE_ID } from '@/data/portfolio';
import type { RESUME } from '@/data/resume';

type ProjectHref = (typeof RESUME.projects)[number]['href'];

// 이력서 상세는 케이스마다 면접에서 이야기할 설계 판단 2~3개만 둔다.
// 나머지 구현 세부는 포트폴리오(portfolio.ts)에 남긴다.
interface ResumeCaseCopy {
  summary: string;
  problem: readonly string[];
  role: string;
  decisionGroups: readonly {
    title?: string;
    decisions: readonly {
      title: string;
      rationale: string;
      details?: readonly string[];
    }[];
  }[];
  result: {
    outcome: string;
  };
  pdfDesignOnNewPage?: boolean;
}

export const RESUME_CASE_COPY: Record<ProjectHref, ResumeCaseCopy> = {
  '/portfolio/#payment-consistency': {
    summary: '승인 웹훅과 취소 요청을 DB에 남겨 두고, 처리가 끊기면 PG 상태와 다시 대조해 결제를 마무리',
    problem: [
      'PG 승인은 DB 롤백으로 되돌릴 수 없어, 결제는 승인됐는데 주문 저장만 실패하는 경우가 생길 수 있었음',
      '같은 웹훅이 여러 번 올 수 있었고, 취소 응답이 끊기면 실제로 취소됐는지 알 수 없었음',
    ],
    role: 'PortOne으로 EasyPay와 PayPal을 연동하고 결제 금액 대조, PayPal 웹훅 서명 검증, 주문 저장과 포인트 적립, 보상 취소 구현',
    decisionGroups: [
      {
        decisions: [
          {
            title: 'PG 승인과 내부 저장의 트랜잭션 분리',
            rationale: 'PG 거래와 금액을 대조한 다음 주문과 포인트를 커밋. 저장에 실패하면 승인을 되돌리는 보상 취소를 요청',
          },
          {
            title: 'EasyPay 승인 웹훅 재처리와 중복 반영 방지',
            rationale: '웹훅은 받자마자 별도로 저장해 주문 저장이 롤백돼도 기록이 남게 하고, 끝나지 않은 건은 PG 승인 상태를 조회해 이어서 처리',
            details: ['결제 행을 잠근 채 주문, 포인트, 웹훅 완료 처리를 한 트랜잭션으로 커밋'],
          },
          {
            title: '취소 응답 유실 복구와 멱등 재시도',
            rationale: '취소 요청은 PG 호출 전에 저장. 응답이 없으면 PG 거래 상태를 조회해, 이미 취소됐으면 내부 상태만 확정하고 아직 승인 상태인 건만 재시도',
            details: ['PayPal은 멱등 키와 요청 본문까지 저장해 키 유효 기간(3시간) 안에는 같은 값으로 다시 보내고, 기간이 지나면 취소 내역을 조회한 뒤 결정'],
          },
        ],
      },
    ],
    result: {
      outcome: '같은 승인 웹훅이 다시 와도 주문과 포인트는 한 번만 반영. 보상 취소, 웹훅 서명 검증, 취소 시 비관적 락은 운영에 반영했고, 웹훅 재처리와 취소 복구는 PG 스텁 통합 테스트로 검증',
    },
  },
  '/portfolio/#domain-migration': {
    summary: '도메인을 옮길 때마다 반복되던 분석과 판단을 스킬로 만들고, 이 스킬로 12개 도메인을 레이어드 구조에서 Modular Monolith로 옮김',
    problem: [
      'api와 domain 패키지에 흩어진 코드를 도메인별 패키지로 옮겨야 했는데, 도메인마다 엔티티 관계와 외부 의존, 테스트 범위가 달랐음',
      '같은 구조 문제를 도메인마다 다르게 판단하면 옮긴 도메인끼리 구조가 어긋날 수 있었음',
    ],
    role: '도메인 이전 스킬과 분석 워크플로, 이전 규칙을 만들고 12개 도메인을 직접 이전',
    decisionGroups: [
      {
        decisions: [
          {
            title: '분석은 서브 에이전트가 읽기 전용으로 병렬 수행',
            rationale: '엔티티, 들어오는 의존, 나가는 의존, API, 테스트, 경계, 부수 효과의 7개 관점을 읽기 전용 에이전트가 하나씩 맡아 분석하고, 결과를 합쳐 이동 계획을 제안',
          },
          {
            title: '규칙으로 정해지는 결정은 자동, 애매한 결정만 사람에게',
            rationale: '폴더 구조처럼 규칙으로 정해지는 결정은 근거 규칙과 함께 적용하고, 규칙이 없는 구조 결정만 질문. 파일 이동, 이슈 등록, PR은 사람이 승인',
          },
          {
            title: '경로만 옮기고, 스크립트와 빌드로 확인한 뒤 완료 판정',
            rationale: '이동 단계에서는 경로와 import만 바꾸고 API URL, 로직, DB는 그대로 둠. 구 경로와 구 패키지 참조가 0개인지 스크립트로 확인하고, 전체 빌드와 테스트가 통과해야 완료로 판정',
            details: [
              '옮긴 도메인마다 테스트를 보강해 file 도메인은 라인 커버리지 43% → 89.5%',
              '공유 보안 설정의 인증 예외 경로를 지웠다가 다른 도메인 테스트 컨트롤러 7개가 인증을 요구하게 된 뒤, 공유 설정도 소유 확인 대상으로 규칙에 추가',
            ],
          },
        ],
      },
    ],
    result: {
      outcome: 'API URL과 DB는 그대로 둔 채 12개 도메인을 같은 규칙과 구조로 이전. 스킬을 다듬으며 옮긴 첫 도메인은 4일이 걸렸고, 이후에는 빠르면 하루에 하나씩 이전',
    },
  },
  '/portfolio/#external-integrations': {
    summary: '생산 관리 시스템(MES)과 택배 송장 서비스(GoodsFlow)를 연동해, 관리자가 손으로 하던 생산 상태 입력과 송장 발급, 배송 추적을 자동화',
    problem: [
      '고객사 관리자가 생산 진행 상태와 송장, 배송 상태를 직접 입력하고 확인했음',
      '한 병원으로 나가는 여러 장치가 포장 완료 시 품목마다 따로 배송으로 생성됐음',
      '외부 API는 일시적으로 실패할 수 있었고, 송장 주소를 출력할 때마다 병의원 정보에서 다시 조회해 주소가 바뀌면 결과도 달라졌음',
    ],
    role: 'MES 연동(생산 계획 전달, 상태 수신), GoodsFlow 송장 발급과 배송 추적, 출고·포장·배송 API 구현',
    decisionGroups: [
      {
        decisions: [
          {
            title: 'MES와 GoodsFlow 상태를 ODS 공정과 연동',
            rationale: 'ODS가 MES에 생산 계획을 보내고 MES의 상태 업데이트를 받아 공정 단계를 전환. GoodsFlow 송장 발급과 배송 추적 결과로 출고, 포장, 배송 단계를 진행하고 단계마다 공정 이력을 남김',
            details: ['로컬에서는 실제 MES 대신 가짜 클라이언트가 동작하도록 프로필로 분리'],
          },
          {
            title: '여러 품목을 배송 한 건으로 묶음',
            rationale: '포장 완료 시 품목마다 배송이 따로 생기던 문제를 고쳐 한 배송으로 묶음. 품목명은 품목별로 두고, 배송에는 "A품목 외 N건" 같은 대표 이름을 저장',
          },
          {
            title: '외부 호출 실패와 주소 변경에 대비',
            rationale: '배송 추적 호출은 타임아웃과 5xx에만 최대 3회, 1초 → 2초 → 4초 간격으로 재시도하고 4xx는 재시도하지 않음',
            details: ['송장 등록 시점에 병의원 배송지를 배송 건에 복사해, 이후 주소가 바뀌어도 이미 나간 배송 건의 주소는 그대로 유지'],
          },
        ],
      },
    ],
    result: {
      outcome: '관리자가 직접 하던 생산 상태 입력과 송장 발급, 배송 조회를 없애고, 운영에서 월 200건 이상 배송을 수작업 없이 완료',
    },
  },
  '/portfolio/#process-modernization': {
    summary: '기본 공정에 섞여 있던 추가 교정 공정 3종의 접수·보증 규칙을 공정별 모델로 분리하고 기존 데이터를 이관',
    problem: [
      '추가 공정마다 접수 조건, 보증 횟수, 이후 상태 흐름이 달랐음',
      '이 차이가 기본 공정 한 곳에 조건 분기로 쌓여 있었고, 운영 데이터와 V1 API를 살려 둔 채 구조를 바꿔야 했음',
    ],
    role: '추가 교정 공정 3종의 상태 흐름을 정리하고 V2 엔티티, 사용자와 관리자 API, DB 마이그레이션 구현',
    decisionGroups: [
      {
        decisions: [
          {
            title: '공정마다 상태와 접수 조건을 따로 관리',
            rationale: '접수 조건, 보증 횟수, 허용하는 상태 전이를 공정마다 각자의 모델에 두어 기본 공정의 조건 분기를 없앰',
            details: ['치료계획서와 생산계획 API도 각 공정이 허용하는 상태 전이에 맞춰 나눔'],
          },
          {
            title: '데이터 이관을 마친 뒤 V1 구조 제거',
            rationale: '기존 공정 기록을 계속 쓸 수 있게 V2 모델을 만들어 데이터를 옮긴 다음, 쓰지 않게 된 V1 구조를 지움',
            details: ['운영 데이터는 14단계 이관 스크립트로 옮기고, 이관 SQL은 다시 실행해도 결과가 같도록 작성'],
          },
        ],
      },
    ],
    result: {
      outcome: '보증 횟수 정책처럼 공정별 규칙이 바뀌어도 해당 공정 모델 안에서 처리. 쓰지 않게 된 V1 테이블 11개와 엔티티 18개, 관련 API 제거',
    },
  },
  '/portfolio/#query-performance': {
    summary: '월 조회의 실행계획과 WHERE 절을 대조해 측정 테이블을 전체 스캔하던 원인을 찾음',
    problem: [
      '해양 대기질 측정값이 5분마다 쌓여 한 달에 12만 건이 넘었고, 측정 테이블은 수백만 행이었음',
      '측정소, 지역과 조인하는 월 조회 쿼리가 한 번에 약 7분 40초 걸렸음',
      '기존 쿼리는 조회할 달을 고르려고 WHERE 절에서 측정 시각을 TO_CHAR로 연월 문자열로 바꿔 비교했음',
    ],
    role: '실행계획과 WHERE 절을 대조해 병목을 찾고, 조회 조건과 기존 복합 인덱스의 컬럼 순서를 조정',
    decisionGroups: [
      {
        decisions: [
          {
            title: '실행계획에서 측정 테이블의 Full Table Scan 발견',
            rationale: '측정소, 지역과 조인할 때 날짜 컬럼이 든 복합 인덱스를 타지 않았음. WHERE 절의 TO_CHAR 조건이 원인이었음',
          },
          {
            title: '연월 문자열 비교를 날짜 범위 조건으로 변경',
            rationale: '날짜 컬럼을 가공하지 않고 월 시작 이상, 다음 달 시작 미만으로 직접 비교',
          },
          {
            title: '기존 복합 인덱스에서 날짜 컬럼을 맨 앞으로 이동',
            rationale: '월 조회는 날짜 범위로 먼저 좁혀야 읽는 행이 적었음',
            details: [
              '테스트 데이터로 비교했을 때 TO_CHAR 조건은 ALL, 날짜 범위 조건은 range로 접근했고 평균 읽은 행은 4,419,072 → 120,960',
              '측정소를 앞에 둔 인덱스는 같은 월 조회에서 측정소마다 접근(ref)해 더 많은 행을 읽었음',
            ],
          },
        ],
      },
    ],
    result: {
      outcome: '운영 DB의 월 조회 쿼리 실행 시간 459,532ms(약 7분 40초) → 3.4초',
    },
  },
  [`/portfolio/#${EZIS_APM_CASE_ID}`]: {
    pdfDesignOnNewPage: true,
    summary: 'OpenTelemetry 전환에 합류해 수신, 저장, 조회 구조를 다시 설계하고 요청이 끝나기 전에 SQL과 스레드를 보는 진단 기능 구현',
    problem: [
      '자체 Agent의 Java 코드 약 5만 6천 줄 중 HTTP·JDBC 계측이 약 4,900줄이었고, 유지보수 부담 때문에 입사 전부터 OpenTelemetry로 전환하던 중이었음',
      '요청이 진행되는 동안에는 건수만 보였음. SQL은 요청이 끝나야 볼 수 있었고, 스레드 스택은 JVM 단위로 10분마다 수집돼 어느 요청의 것인지 알기 어려웠음',
      '설계 기준은 JVM 50개가 각각 평균 10 TPS를 처리하는 환경으로, 하루 약 4,300만 건의 요청 규모',
      '완료 이력과 집계는 그대로 두면서 진행 중인 요청의 최신 상태를 운영 화면에 보여줘야 했음',
    ],
    role: '기획 1명, 백엔드 2명, 프론트엔드 1명인 팀에서 전환을 이어받음. HTTP와 JDBC는 OpenTelemetry 자동 계측에 맡기고 Agent 확장, Receiver의 시작·진행·완료 처리, Queue 수신 개선, 진행 중 요청 조회 API를 직접 구현',
    decisionGroups: [
      {
        title: 'Agent에서 수집',
        decisions: [
          {
            title: '실행 중인 JDBC 호출을 원래 요청에 연결',
            rationale: 'JDBC는 다른 스레드에서 실행될 수 있고 스레드 풀의 스레드도 재사용되므로, 스레드가 아니라 부모 Span을 따라가 원래 요청을 찾음',
          },
          {
            title: '진행 중 요청 목록은 모두 유지하고 상세 수집에만 상한 적용',
            rationale: '대상 JVM에 부담을 주지 않도록 3초 이상 걸린 요청의 SQL과 스택만 3초마다 기본값 30건까지 수집. 직전 전송이 끝나지 않았으면 그 주기는 건너뜀',
          },
        ],
      },
      {
        title: 'APM 서버에서 처리',
        decisions: [
          {
            title: 'Queue 수신을 2ms 폴링에서 연결별 대기로 변경',
            rationale: 'Receiver는 메시지마다 ACK를 받은 뒤 다음 메시지를 보내는데, Queue는 데이터가 없으면 수신 작업을 반환하고 약 2ms 뒤 다시 실행해 그 사이 Receiver에 적체가 쌓였음. 연결마다 다음 데이터를 기다리도록 바꿈',
          },
          {
            title: '진행 중 상태와 완료 이력의 처리 경로 분리',
            rationale: '기존 완료 집계와 별도로 최신 상태를 보여줄 수 있게 OTLP 이벤트를 시작, 진행, 완료로 나눠 처리',
            details: [
              '진행 중 요청의 스냅샷은 메모리의 최신 상세만 갱신해 조회 서버(WAS)로 보내고, 완료 Span이 오면 목록에서 빼서 완료 집계와 PostgreSQL 이력에 기록',
              '늦게 도착한 스냅샷은 요청 키(Trace ID와 진입 Span ID)와 순번으로 걸러, 오래된 상세가 최신 값을 덮거나 끝난 요청이 목록에 다시 올라오지 않게 함',
            ],
          },
        ],
      },
    ],
    result: {
      outcome: '진행 중 요청의 SQL과 스레드를 3초마다 볼 수 있게 됨. Queue 수신 방식을 바꿔, 기존 방식으로는 31초 만에 데이터가 버려져 멈추던 사내 부하 테스트(WAS 10대, 총 1,000 TPS)를 15분 동안 버려진 데이터 없이 통과',
    },
  },
};
