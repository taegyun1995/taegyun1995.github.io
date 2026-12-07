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
    summary: '승인 웹훅과 취소 요청을 먼저 저장하고, 처리 중단 뒤 PG 상태를 확인해 결제 반영 재개',
    problem: [
      'PG 승인과 ODS 저장을 한 트랜잭션으로 묶을 수 없어 결제는 승인돼도 주문 저장만 실패할 수 있었음',
      '중복 웹훅은 한 번만 반영해야 했고, 취소 응답이 없으면 PG에 취소됐는지부터 확인해야 했음',
    ],
    role: 'PortOne EasyPay·PayPal 연동, 결제 금액 대조와 PayPal 웹훅 서명 검증, 주문·포인트 반영과 보상 취소 구현',
    decisionGroups: [
      {
        title: '결제 승인 처리',
        decisions: [
          {
            title: 'PG 승인과 내부 반영의 트랜잭션 분리',
            rationale: 'PG 거래와 금액을 확인한 뒤 내부 반영을 커밋. PG 승인은 DB 롤백으로 되돌릴 수 없어 저장 실패 시 보상 취소 요청',
          },
        ],
      },
      {
        title: '장애 뒤 재처리',
        decisions: [
          {
            title: 'EasyPay 승인 웹훅 재처리와 중복 반영 방지',
            rationale: '내부 반영이 롤백돼도 기록이 남도록 웹훅을 먼저 저장하고, 미완료 건은 PG 승인 조회부터 재처리',
            details: ['결제 행을 잠근 채 주문·포인트 반영과 이벤트 완료를 한 트랜잭션으로 커밋'],
          },
          {
            title: 'EasyPay 사용자·관리자 취소의 응답 유실 복구',
            rationale: '취소 요청값을 먼저 저장하고, 응답이 없으면 PG 거래 상태부터 조회',
            details: ['전체 취소 확인 시 내부 상태만 확정. 승인 상태에서 조건을 충족한 건만 저장된 요청으로 재시도'],
          },
          {
            title: 'PayPal 관리자·보상 취소의 멱등 재처리',
            rationale: '첫 호출 전에 멱등 키·요청 본문을 저장하고 유효 기간 안에는 같은 값으로 재시도',
            details: ['유효 기간이 지나면 PG 취소 내역부터 조회. 이미 취소된 거래는 추가 요청 없이 확정'],
          },
        ],
      },
    ],
    result: {
      outcome: '같은 승인 웹훅이 다시 와도 주문·포인트 1회 반영. 이미 취소된 거래는 PG 확인 뒤 추가 요청 없이 확정',
      evidence: '운영 서비스에 반영. 승인 처리 중단과 취소 응답 유실은 PG HTTP 스텁을 사용한 통합 테스트로 재현',
    },
  },
  '/portfolio/#external-integrations': {
    summary: 'MES·GoodsFlow를 연동해 생산 상태 입력과 송장 발급·배송 추적을 자동화하고, 출고·포장·배송을 풀필먼트로 이전',
    problem: [
      '생산 진행 상태와 송장 발급, 배송 상태를 담당자가 직접 입력하고 확인했음',
      '공정·배송 서비스에 흩어진 코드를 옮기면서 기존 API·DB 스키마와 공동 배송을 유지해야 했음',
      '다른 장치의 배송이나 보증 기간이 남아 있으면 환자 공정을 완료할 수 없었음',
      '출고나 포장 요청이 동시에 들어와도 후속 계획과 이력은 한 건씩만 생성해야 했음',
    ],
    role: 'GoodsFlow 송장 발급·배송 추적과 MES 생산 콜백을 구현하고, 이후 출고·포장·배송 모듈 설계와 코드 이전 담당',
    decisionGroups: [
      {
        title: '외부 생산·배송 연동',
        decisions: [
          {
            title: 'MES 생산 진행과 GoodsFlow 배송 상태를 ODS에 반영',
            rationale: 'MES 콜백과 GoodsFlow 웹훅·조회 응답을 ODS 상태로 바꾸고, 발송 당시 수취 주소와 배송 이력 보존',
          },
        ],
      },
      {
        title: '풀필먼트 모듈 설계',
        decisions: [
          {
            title: '포장 완료와 배송 계획 생성을 함께 이전',
            rationale: '두 동작이 한 트랜잭션에서 처리돼 첫 이전 단위로 묶음. 이전 전후 API 응답과 상태 전이를 비교',
          },
          {
            title: '배송 상태와 환자 공정의 완료 판단을 분리',
            rationale: '풀필먼트는 생산계획 ID로 배송 결과를 전달. 남은 장치와 보증 기간을 확인하는 완료 판단은 환자 공정에서 처리',
          },
          {
            title: '생산 전달을 취소해도 다른 배송 계획은 보존',
            rationale: '여러 계획이 한 배송 건을 공유. 송장 출력 전 취소는 해당 계획만 정리하고, 마지막 계획 취소 시 배송 건 삭제',
          },
          {
            title: '동시 출고·포장 요청의 중복 생성 방지',
            rationale: 'DB에서 대기 상태인 행만 갱신. 상태 변경에 성공한 요청의 후속 계획과 이력을 같은 트랜잭션에 저장',
          },
        ],
      },
    ],
    result: {
      outcome: '생산 상태 입력·송장 발급·배송 추적을 자동화해 2026.07~10 운영에서 월 200건 이상 배송 완료 처리',
      evidence: 'MariaDB에서 동시 출고·포장 요청을 재현해 후속 계획과 이력이 각각 1건만 저장되는지 확인',
    },
  },
  '/portfolio/#process-modernization': {
    summary: '기본 공정에 있던 추가 교정 공정 3종의 접수·보증 규칙을 분리하고 기존 데이터를 새 모델로 이관',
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
            rationale: '공정별 모델에서 접수 조건·보증 횟수·상태 전이를 관리',
            details: ['치료계획서·생산계획 API도 각 공정이 허용하는 상태 전이에 맞춰 분리'],
          },
          {
            title: '데이터 이관을 마친 뒤 V1 구조 제거',
            rationale: '기존 공정 기록을 이어 쓸 수 있도록 공정별 V2 모델을 먼저 만들어 데이터를 이관한 뒤 미사용 V1 구조 제거',
          },
        ],
      },
    ],
    result: {
      outcome: 'V2 데이터 이관 뒤 미사용 V1 테이블 11개·엔티티 18개와 관련 API 제거',
      evidence: 'API 통합 테스트로 공정별 주요 상태 변경 확인',
    },
  },
  '/portfolio/#query-performance': {
    summary: '월 조회의 실행계획과 WHERE 절을 대조해 측정 테이블을 전체 스캔하는 문제 진단',
    problem: [
      '해양 대기질 측정값이 5분마다 쌓여 월평균 12만 건이 넘었고, 측정 테이블은 수백만 행이었음',
      '측정소, 지역과 조인하는 월 조회 쿼리는 한 번 실행에 약 7분 40초가 걸렸음',
      '기존 쿼리는 조회할 달을 고르기 위해 WHERE 절에서 측정 시각을 TO_CHAR로 연·월 문자열로 바꿔 비교했음',
    ],
    role: '실행계획과 WHERE 절을 대조해 병목을 찾고, 조회 조건과 기존 복합 인덱스의 컬럼 순서 조정',
    decisionGroups: [
      {
        decisions: [
          {
            title: '실행계획에서 측정 테이블의 Full Table Scan 확인',
            rationale: '측정소·지역과 조인할 때 날짜 컬럼을 포함한 복합 인덱스가 쓰이지 않았음. WHERE 절의 TO_CHAR 조건으로 원인을 좁힘',
          },
          {
            title: '연월 문자열 비교를 날짜 범위 조건으로 변경',
            rationale: '같은 달을 조회하면서 인덱스를 쓸 수 있게 날짜 컬럼을 월 시작 이상·다음 달 시작 미만으로 직접 비교',
          },
          {
            title: '기존 복합 인덱스에서 날짜 컬럼을 맨 앞으로 이동',
            rationale: '월 조회에서 날짜 범위로 먼저 좁힐 수 있도록 날짜 컬럼을 인덱스 선두에 배치',
            details: [
              '테스트 데이터에서 날짜 선두 인덱스로 비교. TO_CHAR는 ALL, 날짜 범위 조건은 range로 접근해 평균 읽은 행 4,419,072 → 120,960',
              '측정소 선두 인덱스는 같은 월 조회에서 측정소별로 접근(ref)해 더 많은 행을 읽음',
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
    summary: 'OpenTelemetry 전환을 이어받아 수신·저장·조회 구조를 다시 설계하고, 요청 종료 전 SQL·스레드 진단 기능 구현',
    problem: [
      '자체 Agent의 Java 코드 약 5만 6천 줄 중 HTTP·JDBC 계측이 약 4,900줄. 유지보수 부담으로 입사 전인 2025년 7월에 OpenTelemetry 전환 시작',
      '진행 중에는 요청 건수만 보였음. SQL은 종료 뒤에야 볼 수 있었고, 스레드 스택은 10분마다 JVM 단위로 수집돼 요청과 연결하기 어려웠음',
      'JVM 50개가 각각 평균 10 TPS를 처리하는 환경이 설계 기준. 하루 약 4,300만 건 규모',
      '완료 이력·집계를 유지하면서 운영 화면에 진행 중인 요청의 최신 상태도 보여줘야 했음',
    ],
    role: '기획 1명·백엔드 2명·프론트엔드 1명인 팀에서 전환을 이어받아 수신·저장·조회 구조 재설계. Agent 확장, Receiver 상태 처리, 진행 중 요청 조회 API 직접 구현',
    decisionGroups: [
      {
        title: 'Agent에서 SQL·스레드 수집',
        decisions: [
          {
            title: 'EZIS 진단은 OpenTelemetry Agent 확장으로 구현',
            rationale: 'HTTP·JDBC는 OpenTelemetry 자동 계측을 사용하고, 진행 중 요청 진단은 EZIS Agent 확장으로 구현',
            details: ['JDBC Span의 이전 SQL 속성과 새 SQL 속성을 모두 처리'],
          },
          {
            title: '실행 중인 JDBC 호출을 원래 요청에 연결',
            rationale: 'JDBC가 다른 스레드에서 실행될 수 있고 풀의 스레드도 재사용돼 부모 Span으로 원래 요청을 찾아 연결',
            details: [
              'JDBC를 실행한 스레드의 스택 수집. 같은 요청이 연속으로 스레드를 점유한 샘플에서만 CPU 시간 차이 계산',
              'SQL 텍스트는 JDBC 마스킹이 켜져 있을 때만, 마스킹된 형태로 포함',
            ],
          },
          {
            title: '진행 중 요청 목록은 유지하고 상세 수집에만 상한 적용',
            rationale: '요청 시작 이벤트로 진행 중 목록을 관리. 대상 JVM의 부담을 줄이기 위해 SQL·스택 상세 수집에만 상한 적용',
            details: [
              '3초 이상 진행 중인 요청을 3초마다 기본 30건까지 상세 수집하고, 직전 전송이 끝나지 않았으면 그 주기는 건너뜀',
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
            rationale: '완료 집계와 별도로 최신 진행 상태를 제공할 수 있게 OTLP에서 시작·진행·완료 이벤트를 분기',
            details: [
              '시작 이벤트는 진행 중 목록에 등록하고, 진행 이벤트는 메모리의 최신 상세를 갱신해 조회 서버(WAS)로 전달',
              '완료 Span이 오면 진행 중 목록에서 빼고 완료 집계와 PostgreSQL 이력에 반영',
            ],
          },
          {
            title: '요청 키와 샘플 순번으로 늦게 도착한 데이터 처리',
            rationale: 'Trace ID와 진입 Span ID를 합쳐 같은 Trace의 여러 요청을 구분. 순서가 바뀌어 도착한 샘플은 순번으로 판단',
            details: ['진행 중 목록에 있는 요청에 더 큰 순번만 반영해, 오래된 샘플이 최신 상세를 덮거나 끝난 요청이 목록에 다시 올라오는 것을 막음'],
          },
        ],
      },
    ],
    result: {
      outcome: '진행 중 요청의 SQL·스레드 상세를 3초마다 수집. 사내 부하 테스트 약 1,250 TPS(설계 기준 500 TPS의 2.5배)에서 초당 약 3,600 Span 저장, 유실 0건',
      evidence: '납품 전 사내 테스트 서버에서 동작 중. 2026.10 WAS 50대로 부하 테스트 수행. 같은 Trace 안에서 요청별 갱신·종료는 실제 Agent·JDBC를 연결해 확인',
    },
  },
};
