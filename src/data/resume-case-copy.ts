import { EZIS_APM_CASE_ID } from '@/data/portfolio';
import type { RESUME } from '@/data/resume';

type ProjectHref = (typeof RESUME.projects)[number]['href'];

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
    evidence: string;
  };
  pdfDesignOnNewPage?: boolean;
}

export const RESUME_CASE_COPY: Record<ProjectHref, ResumeCaseCopy> = {
  '/portfolio/#payment-consistency': {
    summary: '승인 처리가 끊기거나 취소 응답이 유실돼도 결제 상태가 어긋나지 않도록, 승인 웹훅과 취소 요청을 먼저 저장하고 PG 상태를 다시 확인해 이어서 반영',
    problem: [
      'PG 승인과 ODS 저장은 한 트랜잭션으로 묶을 수 없어, PG에서는 승인됐는데 주문 저장만 실패할 수 있었음',
      '웹훅이 중복으로 와도 주문과 포인트는 한 번만 반영하고, 취소 응답이 유실되면 PG에서 취소 여부를 확인해야 했음',
    ],
    role: 'PortOne(EasyPay, PayPal) 연동, 결제 금액 대조와 PayPal 웹훅 서명 검증, 주문과 포인트 반영, 보상 취소 구현',
    decisionGroups: [
      {
        title: '결제 승인 처리',
        decisions: [
          {
            title: 'PG 승인과 내부 반영의 트랜잭션 분리',
            rationale: 'PG 승인은 DB 롤백으로 되돌릴 수 없어, 거래와 금액을 검증한 뒤 내부 반영을 커밋하고 저장 실패 시 보상 취소',
          },
        ],
      },
      {
        title: '장애 뒤 재처리',
        decisions: [
          {
            title: 'EasyPay 승인 웹훅 재처리와 중복 반영 방지',
            rationale: '내부 반영이 롤백돼도 다시 시작할 수 있도록 웹훅을 먼저 저장하고, 끝나지 않은 건은 PG 승인 조회부터 다시 처리',
            details: ['결제 행을 잠근 상태에서 주문과 포인트 반영, 이벤트 완료 처리를 한 번에 커밋'],
          },
          {
            title: 'EasyPay 사용자·관리자 취소의 응답 유실 복구',
            rationale: '응답이 없다고 취소 실패로 볼 수 없어, 요청값을 DB에 남기고 재처리할 때 PG 거래 상태부터 조회',
            details: ['이미 전체 취소됐으면 내부 상태만 확정하고, 재시도 조건을 충족한 승인 건만 저장해 둔 요청으로 다시 시도'],
          },
          {
            title: 'PayPal 관리자·보상 취소의 멱등 재처리',
            rationale: '재시도가 새 취소로 처리되지 않도록 첫 호출 전에 멱등 키와 요청 본문을 저장하고, 키가 유효한 동안 재사용',
            details: ['유효 기간이 지나면 PG 취소 내역부터 확인하고, 이미 취소됐으면 다시 요청하지 않고 내부 상태 확정'],
          },
        ],
      },
    ],
    result: {
      outcome: '웹훅이 중복으로 와도 주문과 포인트는 한 번만 반영되고, 취소 응답이 유실돼도 PG 확인 뒤 다시 요청하지 않고 확정',
      evidence: '운영 서비스에 반영. 승인 처리 중단과 취소 응답 유실은 PG HTTP 스텁 통합 테스트로 재현해 검증',
    },
  },
  '/portfolio/#external-integrations': {
    summary: '사람이 입력하던 생산 상태와 송장 발급·배송 추적을 MES·GoodsFlow 연동으로 자동화하고, 출고·포장·배송 처리를 풀필먼트 모듈로 분리',
    problem: [
      '생산 진행 상태와 송장 발급, 배송 상태를 담당자가 직접 입력하고 확인했음',
      '흩어진 공정·배송 코드를 옮기면서도 기존 API와 DB 스키마, 공동 배송 구조는 그대로 유지해야 했음',
      '장치 하나가 배송돼도 다른 장치의 배송이나 보증 기간이 남아 있으면 환자 공정을 끝내면 안 됐음',
      '출고나 포장 요청이 동시에 들어와도 후속 계획과 이력은 한 건씩만 생성해야 했음',
    ],
    role: 'GoodsFlow 송장 발급과 배송 추적 연동, MES 생산 콜백 구현을 맡았고, 이후 출고·포장·배송 모듈을 설계해 이전',
    decisionGroups: [
      {
        title: '외부 생산·배송 연동',
        decisions: [
          {
            title: 'MES 생산 진행과 GoodsFlow 배송 상태를 ODS에 반영',
            rationale: '콜백, 웹훅, 추적 응답으로 받은 외부 진행 상황을 ODS 상태로 변환하고, 발송 당시 주소와 배송 이력 저장',
          },
        ],
      },
      {
        title: '풀필먼트 모듈 설계',
        decisions: [
          {
            title: '포장 완료와 배송 계획 생성부터 먼저 이전',
            rationale: '두 동작은 한 트랜잭션으로 반영돼서 함께 옮기고, 이전 전후의 API 응답과 상태 변화를 비교해 동작이 같은지 확인',
          },
          {
            title: '배송 상태와 환자 공정의 완료 판단을 분리',
            rationale: '공정 완료는 남은 장치 배송과 보증 기간까지 봐야 해서, 풀필먼트는 배송 결과만 전달하고 판단은 환자 공정에 둠',
          },
          {
            title: '생산 전달을 취소해도 다른 배송 계획은 보존',
            rationale: '여러 계획이 배송 건을 공유해, 송장 출력 전 취소는 해당 계획만 정리하고 마지막 계획 취소 때만 배송 건 삭제',
          },
          {
            title: '동시 출고·포장 요청의 중복 생성 방지',
            rationale: '동시 요청이 같은 상태를 읽을 수 있어, 대기 상태인 행만 갱신하고 변경에 성공한 요청만 후속 계획과 이력 저장',
          },
        ],
      },
    ],
    result: {
      outcome: '생산 상태 입력과 송장 발급·배송 추적을 자동화했고, 출고나 포장 요청이 동시에 들어와도 후속 계획과 이력은 각각 1건만 생성',
      evidence: '운영 반영 후 월 200건 이상(2026.07~10) 배송 완료 처리. 동시 요청은 MariaDB에서 재현해 최종 저장 상태 확인',
    },
  },
  '/portfolio/#process-modernization': {
    summary: '추가 교정 공정 3종에 각자의 상태와 접수 규칙을 적용하고, 기존 데이터를 새 모델로 이관',
    problem: [
      '추가 공정마다 접수 조건, 보증 횟수, 이후 상태 흐름이 달랐음',
      '이 차이가 기본 공정 한 곳의 조건 분기로 쌓여 있었고, 기존 운영 데이터와 V1 API를 유지하면서 구조를 바꿔야 했음',
    ],
    role: '추가 교정 공정 3종의 상태 흐름을 정리하고 V2 엔티티, 사용자와 관리자 API, DB 마이그레이션 구현',
    decisionGroups: [
      {
        decisions: [
          {
            title: '공정마다 상태와 접수 조건을 따로 관리',
            rationale: '공정마다 접수 조건과 보증 횟수가 달라서, 기본 공정에 분기를 더 늘리는 대신 상태와 허용 규칙을 공정별 모델로 옮김',
            details: ['치료계획서와 생산계획 API도 각 공정이 허용하는 상태 변경에 맞춰 분리'],
          },
          {
            title: '데이터 이관을 마친 뒤 V1 구조 제거',
            rationale: '기존 공정 기록을 새 모델에서 이어 쓸 수 있도록 공정별 V2 모델을 먼저 만들고, 데이터 이관이 끝난 뒤 쓰지 않는 구조를 제거',
          },
        ],
      },
    ],
    result: {
      outcome: 'V2로 데이터를 이관한 뒤, 쓰지 않는 V1 테이블 11개와 엔티티 18개, 관련 API 제거',
      evidence: 'API 통합 테스트로 공정별 주요 상태 변경 확인',
    },
  },
  '/portfolio/#query-performance': {
    summary: '날짜 컬럼이 들어간 인덱스가 있는데도 월 조회에서 측정 테이블을 전체 스캔하는 원인을 실행계획으로 진단',
    problem: [
      '해양 대기질 측정값이 5분마다 쌓여 월평균 12만 건이 넘었고, 측정 테이블은 수백만 행이었음',
      '측정소, 지역과 조인하는 월 조회 쿼리는 한 번 실행에 약 7분 40초가 걸렸음',
      '기존 쿼리는 같은 달 데이터를 찾으려고 WHERE 절에서 측정 시각을 TO_CHAR로 연월 문자열로 바꿔 비교했음',
    ],
    role: '실행계획과 WHERE 절을 대조해 병목을 찾고, 조회 조건과 기존 복합 인덱스의 컬럼 순서 조정',
    decisionGroups: [
      {
        decisions: [
          {
            title: '실행계획에서 측정 테이블의 Full Table Scan 확인',
            rationale: '측정소·지역을 조인하는 월 조회에서 날짜 컬럼을 포함한 복합 인덱스가 쓰이지 않았음. WHERE 절을 대조해 TO_CHAR로 날짜를 바꿔 비교하는 조건으로 원인을 좁힘',
          },
          {
            title: '연월 문자열 비교를 날짜 범위 조건으로 변경',
            rationale: '같은 월 범위를 유지하면서 인덱스를 쓸 수 있도록, 날짜 컬럼을 변환하지 않고 "월 시작 이상, 다음 달 시작 미만"으로 비교',
          },
          {
            title: '기존 복합 인덱스에서 날짜 컬럼을 맨 앞으로 이동',
            rationale: '월 조회에서 날짜 범위로 먼저 좁힐 수 있도록 날짜 컬럼을 인덱스 선두에 배치',
            details: [
              '가정 데이터에서는 날짜 선두 인덱스가 있어도 TO_CHAR 조건은 전체 스캔(ALL). 날짜 범위 조건으로 바꾸자 range로 접근하고 평균 읽은 행은 4,419,072 → 120,960으로 감소',
              '같은 조회에서 측정소를 선두에 둔 인덱스는 측정소마다 따로 접근(ref)해, 날짜 선두 인덱스보다 더 많은 행을 읽음',
            ],
          },
        ],
      },
    ],
    result: {
      outcome: '월 조회 쿼리 실행 시간 459,532ms(약 7분 40초) → 3.4초',
      evidence: '운영 DB에서 측정',
    },
  },
  [`/portfolio/#${EZIS_APM_CASE_ID}`]: {
    pdfDesignOnNewPage: true,
    summary: '앞서 시작된 OpenTelemetry 전환을 이어받아 수신·저장·조회 구조를 다시 설계하고, 요청이 끝나야 보이던 SQL과 스레드를 실행 중에 확인하는 진단 기능을 EZIS 확장으로 구현',
    problem: [
      '기존 자체 에이전트는 Java 약 5만 6천 줄(그중 HTTP·JDBC 계측 약 4,900줄) 규모라 소규모 팀이 유지하기 어려워, 입사 전인 2025년 7월부터 기본 계측을 OpenTelemetry로 옮기는 전환이 시작됐음',
      '기존 APM에서는 실행 중인 요청의 건수만 보였고, SQL은 요청이 끝난 뒤에야 조회됐으며, 스레드 스택은 10분마다 JVM 전체로만 수집돼 어느 요청의 것인지 알 수 없었음',
      '요구사항의 설계 기준은 JVM 50개, 평균 10 TPS로 하루 약 4,300만 건의 거래였음',
      '기존의 완료된 요청 추적 이력과 집계는 그대로 두면서, 운영 화면에는 아직 끝나지 않은 요청의 최신 상태도 보여줘야 했음',
      'OpenTelemetry 수집 경로에서 요청의 시작, 진행, 완료 이벤트를 구분하고 수신, 저장, 조회 단계가 각각 무엇을 맡을지 정해야 했음',
    ],
    role: '기획 1명, 백엔드 2명, 프론트엔드 1명인 소규모 조직에서 앞서 시작된 OTel 전환을 이어받아 수신·저장·조회 구조를 다시 설계하고, 진행 중 요청 진단의 Agent 확장, 수신 서버(Receiver) 상태 처리, 활성 요청 조회 API 구현',
    decisionGroups: [
      {
        title: 'Agent 설계: 요청이 끝나기 전에 SQL과 스레드 진단',
        decisions: [
          {
            title: 'EZIS 진단은 OTel Agent 확장으로 구현',
            rationale: '기본 HTTP·JDBC 계측은 OTel 자동 계측을 그대로 쓰고, OTel에 없는 진행 중 요청 진단만 Agent 확장으로 구현',
            details: ['JDBC Span의 이전 SQL 속성과 새 SQL 속성을 모두 처리'],
          },
          {
            title: '실행 중인 JDBC 호출을 원래 요청에 연결',
            rationale: '스레드 풀은 스레드를 재사용하고 JDBC가 다른 스레드에서 실행될 수도 있어서, 부모 Span 문맥으로 JDBC 호출을 원래 요청에 연결',
            details: [
              'JDBC를 실행 중인 스레드의 스택을 수집하고, 같은 요청이 연속으로 스레드를 점유한 샘플에서만 CPU 시간 차이를 계산',
              'SQL 텍스트는 JDBC 마스킹이 켜져 있을 때만, 마스킹된 형태로 포함',
            ],
          },
          {
            title: '활성 요청 목록은 유지하고 상세 수집에만 상한 적용',
            rationale: '대상 JVM의 수집 부담을 제한하면서도 활성 목록은 빠지지 않도록, 목록은 시작 이벤트로 관리하고 SQL과 스택 상세 수집에만 상한을 둠',
            details: [
              '3초 이상 실행 중인 요청을 3초마다 기본 30건까지 상세 수집하고, 직전 전송이 끝나지 않았으면 그 주기는 건너뜀',
              'OTLP 배치는 gRPC 수신 크기 제한에 맞춰 압축 전 4 MiB 이하로 나눠 전송',
            ],
          },
        ],
      },
      {
        title: 'APM 서버 설계',
        decisions: [
          {
            title: '진행 중 상태와 완료 이력의 처리 경로 분리',
            rationale: '기존 완료 집계에 진행 상태가 섞이지 않게 하면서 화면에는 최신 상태를 보여줘야 해서, OTLP 이벤트를 단계별로 다르게 처리',
            details: [
              '시작 이벤트는 활성 목록에 등록하고, 진행 이벤트는 메모리의 최신 상세를 갱신해 조회 서버(WAS)로 전달',
              '완료 Span이 오면 활성 목록에서 빼고 완료 집계와 PostgreSQL 이력에 반영',
            ],
          },
          {
            title: '요청 키와 샘플 순번으로 늦게 도착한 데이터 처리',
            rationale: '한 Trace에 여러 요청이 속할 수 있어서 Trace ID와 진입 Span ID를 함께 키로 쓰고, 도착 순서 대신 샘플 순번으로 최신 여부를 판단',
            details: ['활성 상태인 요청에 더 큰 순번만 반영해, 오래된 샘플이 최신 상세를 덮거나 끝난 요청이 다시 활성화되는 것을 막음'],
          },
        ],
      },
    ],
    result: {
      outcome: '요청이 끝나야 보이던 SQL과 스레드를 실행 중에 3초 주기로 확인하게 했고, 설계 기준 평균(500 TPS)의 2.5배인 약 1,250 TPS 부하 테스트(WAS 50대)에서 초당 약 3,600 Span을 유실 없이 저장',
      evidence: '납품 전, 사내 테스트 서버에서 동작 중. 부하 테스트는 2026.10에 직접 수행했고, 같은 Trace의 요청이 각각 갱신·종료되는 것은 실제 Agent와 JDBC를 연결한 통합 테스트로 확인',
    },
  },
};
