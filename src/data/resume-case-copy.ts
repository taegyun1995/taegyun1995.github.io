import { EZIS_APM_CASE_ID } from '@/data/portfolio';
import type { RESUME } from '@/data/resume';

type ProjectHref = (typeof RESUME.projects)[number]['href'];

interface ResumeCaseCopy {
  summary: string;
  problem: readonly string[];
  role: string;
  decisionGroups: readonly {
    title: string;
    context?: { problem: string; role: string };
    decisions: readonly { title: string; points: readonly string[] }[];
  }[];
  evidence?: readonly string[];
}

export const RESUME_CASE_COPY: Record<ProjectHref, ResumeCaseCopy> = {
  '/portfolio/#payment-consistency': {
    summary: 'PG 승인 후 내부 저장 실패 시 보상 취소를 요청하고, 검증 API와 웹훅이 동시에 도착해도 결제 상태를 한 번만 반영',
    problem: [
      'PG에서 고객 결제가 승인돼도 DB 오류로 ODS에 결제 기록이 저장되지 않을 수 있었음',
      '검증 API와 웹훅이 같은 결제 건을 동시에 처리할 수 있었음',
    ],
    role: 'PortOne EasyPay V1·PayPal V2 연동부터 결제 검증, 내부 상태 반영, 실패 처리까지 담당',
    decisionGroups: [
      {
        title: '설계 판단',
        decisions: [
          {
            title: 'DB 트랜잭션을 내부 결제 상태 반영에 한정',
            points: [
              'PG 승인 호출 뒤 TransactionTemplate로 내부 DB 변경 처리',
              'PG 승인과 내부 저장의 성공 여부가 다를 수 있어 승인 후 저장 실패 시 PG에 보상 취소 요청',
            ],
          },
          {
            title: '결제 건을 잠근 뒤 반영 여부를 다시 확인',
            points: [
              '웹훅 이벤트의 멱등성 검사와 결제 건의 비관적 락을 함께 적용',
              '잠금 획득 후 최신 상태를 다시 읽고 이미 반영된 결제면 종료해 동일 건의 상태 변경을 순차 처리',
            ],
          },
          {
            title: 'PG 규격은 연동 클라이언트에서 변환',
            points: [
              'EasyPay·PayPal 응답을 공통 형식으로 변환해 금액·통화·소유권 검증과 내부 상태 반영을 한 흐름으로 유지',
              'PayPal 웹훅은 서명 검증 후 처리',
            ],
          },
        ],
      },
    ],
    evidence: [
      '주요 결제 실패 시나리오를 통합 테스트로 검증',
      '요청, 비동기 실행, WebClient까지 MDC 추적 정보를 전달해 관련 로그를 한 요청 단위로 확인할 수 있도록 구성',
    ],
  },
  '/portfolio/#external-integrations': {
    summary: 'GoodsFlow와 MES에서 배송·생산 진행 상태를 받아 ODS 운영 화면에서 확인할 수 있도록 연동',
    problem: [
      '배송 등록이나 생산계획 전송이 수락된 뒤에도 실제 진행 상태가 바뀜',
      '두 시스템의 상태 규격이 달랐고, 배송 추적 조회는 일시적으로 실패할 수 있었음',
    ],
    role: 'GoodsFlow 배송 등록·송장·추적 API와 MES 생산계획·상태 콜백을 연동하고 ODS 상태 매핑 구현',
    decisionGroups: [
      {
        title: '설계 판단',
        decisions: [
          {
            title: '요청 접수와 진행 상태를 구분',
            points: [
              '배송은 GoodsFlow 웹훅·추적 조회로, 생산은 MES 상태 콜백으로 진행 상태 반영',
              '배송 추적은 일시적 오류에 한해 재시도',
            ],
          },
          {
            title: '파트너별 규격과 내부 상태를 분리',
            points: [
              '파트너별 클라이언트와 상태 매핑을 분리해 연동 규격 변경의 영향 범위를 해당 경계로 제한',
              '시스템마다 매핑과 테스트를 별도로 유지',
            ],
          },
        ],
      },
    ],
    evidence: [
      '발송 당시 수취 주소와 배송 이력을 저장해 운영자가 과거 배송 정보를 확인할 수 있도록 구성',
      'MES에서 전달한 쉘별 생산 단계를 ODS 공정 상태에 반영',
    ],
  },
  '/portfolio/#process-modernization': {
    summary: '기본 공정에 쌓인 분기를 공정별 V2 모델로 옮기고, 기존 데이터 이관 뒤 미사용 V1 구조 정리',
    problem: [
      '추가 공정마다 접수 조건, 보증 횟수, 이후 상태 흐름이 달랐음',
      '기본 공정에 조건 분기가 쌓여 있었고, 기존 운영 데이터와 V1 API를 고려하면서 구조를 바꿔야 했음',
    ],
    role: '추가 교정 공정 3종의 상태 흐름을 정리하고 V2 엔티티, 사용자·관리자 API, DB 마이그레이션 구현',
    decisionGroups: [
      {
        title: '설계 판단',
        decisions: [
          {
            title: '공정마다 상태와 진입 조건을 별도로 관리',
            points: [
              '접수와 보증 규칙을 공정별 모델로 이동',
              '치료계획서·생산계획 API를 각 공정의 상태 흐름에 맞춰 분리',
            ],
          },
          {
            title: '전환 기간에 V1과 V2를 병행',
            points: ['신규 모델 도입 → 기존 데이터 이전 → 미사용 구조 제거 순으로 진행'],
          },
          {
            title: '단일 배포 안에서 도메인 패키지 경계를 정리',
            points: [
              '레이어별로 흩어진 파일·병원·계약 코드를 도메인별 패키지로 재구성',
              '코드 규칙과 리뷰로 모듈 경계 관리',
            ],
          },
        ],
      },
    ],
    evidence: [
      '주요 상태 전이를 API 통합 테스트로 검증',
      '데이터 이전을 끝낸 뒤 미사용 V1 API·엔티티·테이블 제거',
    ],
  },
  '/portfolio/#query-performance': {
    summary: '월 조회의 Full Table Scan을 확인하고, 날짜 조건과 복합 인덱스 순서를 조정해 조회 시간을 약 7분 40초에서 3.4초로 단축',
    problem: [
      '5분마다 쌓이는 해양 대기질 측정값이 월평균 12만 건을 넘었고, 조회는 연·월 단위였음',
      '기존 쿼리는 같은 달의 측정값을 찾기 위해 WHERE 절에서 TO_CHAR로 측정 시각을 연·월 문자열로 변환해 비교했음',
    ],
    role: '실행계획과 WHERE 절을 대조해 월 조회 병목을 진단하고, 조회 조건과 기존 복합 인덱스의 컬럼 순서 조정',
    decisionGroups: [
      {
        title: '설계 판단',
        decisions: [
          {
            title: '실행계획에서 Full Table Scan 확인',
            points: [
              '날짜 컬럼을 포함한 복합 인덱스가 있는데도 테이블 전체를 읽는 실행계획 확인',
              '날짜 컬럼에 적용한 TO_CHAR 조건으로 원인을 좁힘',
            ],
          },
          {
            title: '연·월 문자열 비교를 날짜 범위 조건으로 변경',
            points: ['날짜 컬럼을 직접 비교해 인덱스로 조회 대상 월을 탐색하도록 수정'],
          },
          {
            title: '기존 복합 인덱스의 날짜 컬럼을 선두로 재배치',
            points: ['월 조회에서 날짜 범위를 먼저 좁힐 수 있도록 인덱스 컬럼 순서 조정'],
          },
        ],
      },
    ],
    evidence: ['운영 서비스의 월 조회 시간을 459,532ms(약 7분 40초)에서 3.4초로 단축'],
  },
  [`/portfolio/#${EZIS_APM_CASE_ID}`]: {
    summary: '운영자가 요청 종료 전에 실행 중 SQL과 스레드 상태를 확인할 수 있도록 Agent부터 서버 조회까지 연결',
    problem: [
      '기존 APM의 완료 추적 이력과 집계를 유지하면서 운영 화면에 진행 중인 요청의 최신 상태도 제공해야 했음',
      'OpenTelemetry 수집 경로에서 시작·진행·완료 이벤트를 구분하고 수신·저장·조회 단계의 책임을 정해야 했음',
    ],
    role: 'APM 전체 수집·처리·저장·조회 흐름의 설계 주도',
    decisionGroups: [
      {
        title: 'Agent 설계',
        context: {
          problem: '소규모 팀에서 자체 HTTP·JDBC 계측 코드와 EZIS 기능을 함께 유지보수해야 했음. 진행 중 요청 진단에는 대상 JVM의 계측 부담과 gRPC 수신 크기 상한도 고려해야 했음',
          role: '기본 계측을 OpenTelemetry Java Agent로 전환하고, EZIS 확장에 JDBC·스레드 상태 샘플러와 스냅샷 배치 전송 구현',
        },
        decisions: [
          {
            title: '기본 계측은 OTel에 맡기고 EZIS 진단은 확장으로 구현',
            points: [
              'HTTP·JDBC 자동 계측을 OTel에 맡겨 직접 관리할 코드 범위 축소',
              'EZIS 확장에서 진행 중 요청을 추적하고 JDBC Span의 이전·신규 SQL 속성을 모두 지원',
            ],
          },
          {
            title: '수집 건수와 전송 크기에 상한 설정',
            points: [
              '3초 이상 진행 중인 요청의 상세를 3초마다 기본 30건까지 수집',
              '이전 전송이 끝나지 않으면 해당 주기의 수집 생략',
              'OTLP 배치는 압축 전 4 MiB 이하로 나눠 전송',
            ],
          },
          {
            title: '실행 중인 JDBC 호출을 원래 요청에 연결',
            points: [
              '부모 Span 문맥으로 JDBC 호출을 요청에 연결하고 실제 실행 스레드의 스택 조회',
              '같은 요청이 스레드를 점유한 연속 샘플에서만 CPU 시간 차 계산',
              '마스킹이 켜진 경우에만 SQL 텍스트 포함',
            ],
          },
        ],
      },
      {
        title: 'APM 서버 설계',
        context: {
          problem: '같은 Trace에 여러 요청이 속할 수 있고, 앞서 수집한 진행 스냅샷이 완료 신호보다 늦게 도착할 수 있었음',
          role: 'Receiver의 이벤트 분기와 활성 요청 상태 갱신을 구현하고, WAS의 활성 요청 목록·상세 조회로 연결',
        },
        decisions: [
          {
            title: '진행 중 상태와 완료 이력의 처리 경로 분리',
            points: [
              '기존 OTLP 경로에서 시작·진행·완료 이벤트를 구분',
              '시작은 활성 목록에 등록하고, 진행은 메모리의 최신 상세를 갱신해 WAS로 전달',
              '완료 Span을 받으면 요청을 활성 목록에서 제거하고 집계와 PostgreSQL 이력에 반영',
            ],
          },
          {
            title: '요청 키와 샘플 순번으로 역순 도착 처리',
            points: [
              'Trace ID와 진입 Span ID를 함께 사용해 같은 Trace 안의 여러 요청을 구분',
              '활성 요청의 더 큰 순번만 반영해 오래된 샘플의 덮어쓰기와 완료 요청 재활성화 방지',
            ],
          },
        ],
      },
    ],
  },
};
