import { EZIS_APM_CASE_ID } from '@/data/portfolio';
import type { RESUME } from '@/data/resume';

type ProjectHref = (typeof RESUME.projects)[number]['href'];

interface ResumeCaseCopy {
  title?: string;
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
    title: 'PG 승인 후 저장 실패와 취소 응답 유실 대응',
    summary: 'PG 결제 상태와 ODS의 결제·주문 상태가 어긋날 수 있는 지점을 찾아 승인·취소 재처리 경로 구현',
    problem: [
      'PG 승인과 ODS 저장은 서로 다른 시스템에서 처리돼 한쪽만 성공할 수 있었음',
      '결제 처리와 웹훅이 경합하고, 취소 응답 유실 시 PG 반영 여부를 확인해야 했음',
    ],
    role: 'PortOne EasyPay·PayPal 연동, 결제 검증과 웹훅, 주문·포인트 반영 및 보상 취소 구현',
    decisionGroups: [
      {
        title: '운영 서비스 설계',
        decisions: [
          {
            title: 'PG 승인과 내부 반영의 트랜잭션 경계 분리',
            points: [
              'PG 승인 검증 후 내부 반영을 트랜잭션으로 처리하고, DB 저장 실패 시 보상 취소 요청',
              'PG 거래·금액을 대조해 내부 반영하고, PayPal 웹훅은 서명 검증 후 처리',
            ],
          },
        ],
      },
      {
        title: '승인·취소 복구 설계',
        decisions: [
          {
            title: 'EasyPay 승인 웹훅 재처리와 중복 반영 방지',
            points: [
              '수신 기록을 먼저 저장하고 결제 행 잠금 아래 주문·포인트 반영과 이벤트 완료를 함께 커밋',
            ],
          },
          {
            title: 'EasyPay 사용자·관리자 취소의 응답 유실 복구',
            points: [
              '취소 작업과 요청값을 DB에 먼저 저장하고, 응답 유실 시 PortOne 거래 상태 조회',
              '전체 취소 확인 시 추가 요청 없이 내부 상태 확정, 조건을 충족한 승인 건만 저장한 요청으로 재시도',
            ],
          },
          {
            title: 'PayPal 관리자·보상 취소의 멱등 재처리',
            points: [
              'PortOne REST API V2의 멱등 키와 본문을 먼저 저장해 재사용하고, 관리자 취소 확인 후 결제·취소 정보·주문 상품과 작업을 함께 확정',
              '로컬 PG HTTP 스텁으로 관리자 취소 응답 유실을 재현해, 추가 POST 없이 취소 확정 확인',
            ],
          },
        ],
      },
    ],
  },
  '/portfolio/#external-integrations': {
    summary: 'MES 생산 완료 이후 출고·포장·송장·배송을 풀필먼트로 묶고, 기존 공정과는 생산계획 ID와 배송 결과로 연결',
    problem: [
      '출고·포장·송장·배송 처리가 공정과 배송 서비스에 흩어져 있었음',
      '기존 API·DB 스키마와 여러 배송 계획이 같은 배송 건을 참조하는 데이터 구조를 유지해야 했음',
      '한 배송이 끝나도 다른 장치의 배송이나 보증 기간이 남으면 환자 공정을 유지해야 했음',
      '같은 출고·포장 요청이 겹쳐도 후속 계획과 이력은 한 건씩 생성돼야 했음',
    ],
    role: 'GoodsFlow 송장·배송 연동과 MES 생산 콜백을 담당하고, 이후 출고·포장·배송 모듈 설계와 이전 구현',
    decisionGroups: [
      {
        title: '운영 연동',
        decisions: [
          {
            title: 'MES 생산 진행과 GoodsFlow 배송 상태를 ODS에 반영',
            points: [
              '생산 콜백과 배송 웹훅·추적 응답을 내부 상태에 매핑하고 발송 당시 수취 주소와 배송 이력을 저장',
            ],
          },
        ],
      },
      {
        title: '풀필먼트 모듈 설계',
        decisions: [
          {
            title: '포장 완료와 배송 계획 생성을 첫 이전 단위로 선정',
            points: [
              '기존 API·JPA 관계를 확인해 한 트랜잭션에서 이어지는 두 처리를 묶고, 이전 전후 상태 전이와 예외 응답을 회귀 테스트로 대조',
            ],
          },
          {
            title: '출고·배송 상태와 환자 공정 완료 판단 분리',
            points: [
              '출고·포장·송장·배송의 저장·조회를 풀필먼트로 옮기고 기존 생산계획 ID로 공정과 연결',
              '배송 결과를 공정에 전달하고, 공정에서 남은 배송과 보증 기간을 확인해 완료 판단',
            ],
          },
          {
            title: '생산 전달 취소 시 다른 배송 계획 보존',
            points: [
              '송장 출력 전 취소에서 다른 계획이 참조하는 배송 건을 유지하고, 마지막 계획을 취소할 때 배송 건 삭제',
            ],
          },
          {
            title: '동시 출고·포장 요청의 중복 생성 방지',
            points: [
              'DB 갱신 조건에 대기 상태를 포함하고, 실제로 전이에 성공한 요청만 후속 계획과 이력을 함께 저장',
              '로컬 MariaDB에서 동시 출고·포장 요청을 재현해 후속 계획과 이력이 한 건씩 생성되는지 확인',
            ],
          },
        ],
      },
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
            title: '새 공정 모델에 맞춰 기존 데이터 이관',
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
        title: 'Agent 설계 · 요청 종료 전 SQL·스레드 진단',
        context: {
          problem: '스레드 풀에서 요청 스레드가 재사용되고 JDBC는 다른 스레드에서 실행될 수 있었음. 소규모 팀의 자체 계측 유지보수 범위와 대상 JVM의 수집 부담, gRPC 수신 크기 상한도 고려해야 했음',
          role: '기본 계측을 OpenTelemetry Java Agent로 전환하고, EZIS 확장의 활성 요청 추적, JDBC·스레드 샘플링, 배치 전송 설계·구현',
        },
        decisions: [
          {
            title: '실행 중인 JDBC 호출을 원래 요청에 연결',
            points: [
              '부모 Span 문맥으로 JDBC 호출을 원래 요청에 연결하고 실제 JDBC 실행 스레드의 스택 수집',
              '같은 요청이 스레드를 점유한 연속 샘플에서만 CPU 시간 차 계산',
              'JDBC 마스킹이 활성화된 경우에만 마스킹된 SQL 텍스트 포함',
            ],
          },
          {
            title: '활성 요청 목록은 유지하며 상세 수집에 상한 적용',
            points: [
              '요청 시작 이벤트로 활성 목록에 등록하고 수집 상한은 SQL·스택 등 상세에 적용',
              '3초 이상 진행 중인 요청을 3초마다 기본 30건까지 상세 수집하고, 직전 전송이 진행 중이면 해당 주기의 상세 수집 생략',
              'OTLP 배치는 gRPC 수신 상한에 맞춰 압축 전 4 MiB 이하로 나눠 전송',
            ],
          },
          {
            title: '자체 HTTP·JDBC 기본 계측을 OTel로 전환',
            points: [
              'HTTP·JDBC 자동 계측을 OTel에 맡겨 소규모 팀이 직접 관리하는 계측 코드 범위 축소',
              '진행 중 요청 진단은 EZIS 확장에 두고, JDBC Span의 이전·신규 SQL 속성 모두 지원',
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
