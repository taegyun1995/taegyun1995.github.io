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
    summary: '승인·취소 작업을 먼저 저장해 처리 중단 뒤에도 이어서 반영할 수 있도록 구현',
    problem: [
      'PG 승인과 ODS 저장을 한 트랜잭션으로 묶을 수 없어, 승인 뒤 주문 저장만 실패할 수 있었음',
      '승인 웹훅이 겹쳐도 주문·포인트는 한 번만 반영하고, 취소 응답을 잃으면 PG 반영 여부를 확인해야 했음',
    ],
    role: 'PortOne EasyPay·PayPal 연동, 결제 대조·PayPal 웹훅 서명 검증, 주문·포인트 반영과 보상 취소 구현',
    decisionGroups: [
      {
        title: '결제 승인 처리',
        decisions: [
          {
            title: 'PG 승인과 내부 반영의 트랜잭션 경계 분리',
            rationale: 'PG 승인은 DB 롤백으로 되돌릴 수 없어 거래·금액 검증 후 내부 반영을 커밋하고, 저장 실패 시 보상 취소',
          },
        ],
      },
      {
        title: '승인·취소 복구',
        decisions: [
          {
            title: 'EasyPay 승인 웹훅 재처리와 중복 반영 방지',
            rationale: '내부 반영이 롤백된 뒤에도 재개할 수 있도록 웹훅을 먼저 저장하고, 미완료 건은 PG 승인 조회부터 재처리',
            details: ['결제 행을 잠근 상태에서 주문·포인트 반영과 이벤트 완료를 함께 커밋'],
          },
          {
            title: 'EasyPay 사용자·관리자 취소의 응답 유실 복구',
            rationale: '응답 유실만으로 취소 실패를 판단할 수 없어 요청값을 DB에 남기고 재처리 시 PG 거래 상태부터 조회',
            details: ['전체 취소면 내부 상태만 확정하고, 조건을 충족한 승인 건만 저장한 요청으로 재시도'],
          },
          {
            title: 'PayPal 관리자·보상 취소의 멱등 재처리',
            rationale: '재시도를 같은 요청으로 처리하도록 첫 호출 전에 멱등 키·본문을 저장하고 보장 기간 안에는 재사용',
            details: ['보장 기간이 지나면 POST 전에 PG 취소 내역부터 대조하고, 취소 확인 시 추가 요청 없이 내부 상태 확정'],
          },
        ],
      },
    ],
    result: {
      outcome: '중복 웹훅에도 주문·포인트 1회 반영, PG 취소 확인 후 추가 요청 없이 결제·주문 상품 취소 확정',
      evidence: '운영 서비스 반영 · 승인 처리 중단과 취소 응답 유실은 PG HTTP 스텁 통합 테스트로 재현해 검증',
    },
  },
  '/portfolio/#external-integrations': {
    summary: '출고·배송 데이터는 풀필먼트로 옮기고, 환자 공정에 배송 결과를 전달해 완료 판단에 사용',
    problem: [
      '공정과 배송 서비스에 분산된 코드를 옮기면서, 기존 API·DB 스키마와 공동 배송을 유지해야 했음',
      '장치 하나가 배송돼도 다른 장치의 배송이나 보증 기간이 남으면 환자 공정을 유지해야 했음',
      '동시에 들어온 출고·포장 요청은 후속 계획과 이력을 각각 한 건씩만 생성해야 했음',
    ],
    role: 'GoodsFlow 송장·배송 연동과 MES 생산 콜백을 담당하고, 이후 출고·포장·배송 모듈 설계와 이전 구현',
    decisionGroups: [
      {
        title: '외부 생산·배송 연동',
        decisions: [
          {
            title: 'MES 생산 진행과 GoodsFlow 배송 상태를 ODS에 반영',
            rationale: '생산·배송 진행은 외부에서 바뀌므로 콜백·웹훅·추적 응답을 ODS 상태로 매핑하고 발송 당시 주소·배송 이력 저장',
          },
        ],
      },
      {
        title: '풀필먼트 모듈 설계',
        decisions: [
          {
            title: '포장 완료와 배송 계획 생성을 첫 이전 단위로 선정',
            rationale: '포장 완료와 배송 계획 생성은 한 트랜잭션으로 반영돼 함께 옮기고, 이전 전후 API 응답과 상태 전이를 대조',
          },
          {
            title: '출고·배송 상태와 환자 공정 완료 판단 분리',
            rationale: '남은 장치 배송과 보증을 함께 봐야 해 생산계획 ID로 배송 결과를 전달하고, 완료 판단은 환자 공정에 유지',
          },
          {
            title: '생산 전달 취소 시 다른 배송 계획 보존',
            rationale: '여러 계획이 한 배송 건을 공유해 송장 출력 전 취소는 해당 계획만 정리하고, 마지막 계획 취소 시 배송 건 삭제',
          },
          {
            title: '동시 출고·포장 요청의 중복 생성 방지',
            rationale: '동시 요청이 같은 상태를 읽을 수 있어 대기 상태인 행만 갱신하고, 전이에 성공한 요청만 후속 계획·이력을 함께 저장',
          },
        ],
      },
    ],
    result: {
      outcome: '동시 출고·포장 요청에도 후속 계획과 이력이 각각 1건만 생성',
      evidence: '운영 서비스 반영 · 동시 요청은 MariaDB에서 재현해 최종 저장 상태 확인',
    },
  },
  '/portfolio/#process-modernization': {
    summary: '추가 교정 공정 3종에 개별 상태와 진입 규칙을 적용하고 기존 데이터를 새 모델로 이전',
    problem: [
      '추가 공정마다 접수 조건, 보증 횟수, 이후 상태 흐름이 달랐음',
      '기본 공정에 조건 분기가 쌓여 있었고, 기존 운영 데이터와 V1 API를 고려하면서 구조를 바꿔야 했음',
    ],
    role: '추가 교정 공정 3종의 상태 흐름을 정리하고 V2 엔티티, 사용자·관리자 API, DB 마이그레이션 구현',
    decisionGroups: [
      {
        decisions: [
          {
            title: '공정마다 상태와 진입 조건을 별도로 관리',
            rationale: '공정마다 접수 조건과 보증 횟수가 달라 기본 공정의 분기를 늘리는 대신 상태와 허용 규칙을 공정별 모델로 이동',
            details: ['치료계획서·생산계획 API도 각 공정에서 허용하는 상태 전이에 맞춰 분리'],
          },
          {
            title: '기존 데이터를 이관한 뒤 미사용 V1 구조 제거',
            rationale: '기존 공정 기록을 새 모델에서 이어 쓸 수 있도록 공정별 V2 모델을 먼저 마련하고, 데이터 이관을 마친 뒤 미사용 구조 제거',
          },
        ],
      },
    ],
    result: {
      outcome: 'V2로 데이터 이관 후 미사용 V1 API·엔티티·테이블 제거',
      evidence: 'API 통합 테스트로 공정별 주요 상태 전이 확인',
    },
  },
  '/portfolio/#query-performance': {
    summary: '날짜 컬럼이 포함된 인덱스가 있는데도 월 조회가 조인마다 측정 테이블 전체를 다시 읽는 원인을 실행계획에서 진단',
    problem: [
      '5분마다 쌓이는 해양 대기질 측정값이 월평균 12만 건을 넘어 측정 테이블이 수백만 행이었고, 조회는 연·월 단위였음',
      '측정소·지역과 조인하는 월 조회 쿼리 한 번의 실행 시간이 약 7분 40초였음',
      '기존 쿼리는 같은 달의 측정값을 찾기 위해 WHERE 절에서 TO_CHAR로 측정 시각을 연·월 문자열로 변환해 비교했음',
    ],
    role: '실행계획과 WHERE 절을 대조해 월 조회 병목을 진단하고, 조회 조건과 기존 복합 인덱스의 컬럼 순서 조정',
    decisionGroups: [
      {
        decisions: [
          {
            title: '실행계획에서 조인마다 반복되는 Full Table Scan 확인',
            rationale: '측정 테이블이 측정소·지역 조인 안쪽에서 반복해서 전체 스캔되고 있었음. 날짜가 포함된 복합 인덱스가 쓰이지 않는 이유를 WHERE 절에서 찾아, TO_CHAR로 날짜를 변환한 값과 비교하는 조건으로 원인을 좁힘',
          },
          {
            title: '연·월 문자열 비교를 날짜 범위 조건으로 변경',
            rationale: '월 단위 조회의 포함 범위를 유지하면서 날짜 인덱스를 쓸 수 있도록 월 시작 이상·다음 달 시작 미만으로 직접 비교',
          },
          {
            title: '기존 복합 인덱스의 날짜 컬럼을 선두로 재배치',
            rationale: '월 조회에서 날짜 범위를 먼저 좁히도록 기존 복합 인덱스의 맨 앞에 날짜 컬럼 배치',
            details: [
              '가정 데이터에서 TO_CHAR 조건은 날짜 선두 인덱스가 있어도 ALL, 날짜 범위 조건 적용 후에는 range로 바뀌고 읽은 행이 4,419,072 → 120,960으로 감소',
              '같은 월 조회에서 측정소 선두는 측정소별로 ref 접근해 날짜 선두의 range 접근보다 더 많은 행을 읽음',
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
    summary: '기존 APM을 OpenTelemetry 기반으로 재설계하면서 HTTP·JDBC 기본 계측은 OTel로 전환하고, EZIS 확장으로 진행 중 요청의 SQL·스레드 진단 구현',
    problem: [
      '소규모 팀이 자체 HTTP·JDBC 계측 코드를 직접 유지하고 있었음',
      '기존 APM의 완료 추적 이력과 집계를 유지하면서 운영 화면에 진행 중인 요청의 최신 상태도 제공해야 했음',
      'OpenTelemetry 수집 경로에서 시작·진행·완료 이벤트를 구분하고 수신·저장·조회 단계의 책임을 정해야 했음',
    ],
    role: '2~3명 팀에서 OTel 기반 재설계의 수집·처리·저장·조회 구조 설계를 주도하고, Agent 확장·Receiver 상태 처리·WAS 활성 요청 API 구현',
    decisionGroups: [
      {
        title: 'Agent 설계 · 요청 종료 전 SQL·스레드 진단',
        decisions: [
          {
            title: '자체 HTTP·JDBC 기본 계측을 OpenTelemetry로 전환',
            rationale: '소규모 팀이 관리할 계측 코드 범위를 줄이기 위해 기본 계측은 OTel에 맡기고, 진행 중 요청 진단은 EZIS 확장에 구현',
            details: ['JDBC Span의 이전·신규 SQL 속성을 모두 처리'],
          },
          {
            title: '실행 중인 JDBC 호출을 원래 요청에 연결',
            rationale: '스레드 풀에서 스레드가 재사용되고 JDBC가 다른 스레드에서 실행될 수 있어 부모 Span 문맥으로 원래 요청에 연결',
            details: [
              'JDBC 실행 스레드의 스택을 수집하고, 같은 요청이 점유한 연속 샘플에서만 CPU 시간 차 계산',
              'JDBC 마스킹이 활성화된 경우에만 마스킹된 SQL 텍스트 포함',
            ],
          },
          {
            title: '활성 요청 목록은 유지하며 상세 수집에 상한 적용',
            rationale: '활성 목록을 유지하면서 JVM 수집 부담을 제한하도록 시작 이벤트로 목록을 관리하고 SQL·스택 상세에만 상한 적용',
            details: [
              '3초 이상 진행 중인 요청을 3초마다 기본 30건까지 상세 수집하고, 직전 전송이 진행 중이면 해당 주기의 상세 수집 생략',
              'OTLP 배치는 gRPC 수신 상한에 맞춰 압축 전 4 MiB 이하로 나눠 전송',
            ],
          },
        ],
      },
      {
        title: 'APM 서버 설계',
        decisions: [
          {
            title: '진행 중 상태와 완료 이력의 처리 경로 분리',
            rationale: '기존 완료 집계에는 진행 상태를 섞지 않으면서 화면에는 최신 상태를 제공해야 해 OTLP 이벤트를 단계별로 분기',
            details: [
              '시작은 활성 목록에 등록, 진행은 메모리의 최신 상세를 갱신해 WAS로 전달',
              '완료 Span으로 활성 목록에서 제거하고 집계와 PostgreSQL 이력에 반영',
            ],
          },
          {
            title: '요청 키와 샘플 순번으로 역순 도착 처리',
            rationale: '한 Trace에 여러 요청이 속할 수 있어 Trace ID와 진입 Span ID를 함께 쓰고, 도착 순서 대신 샘플 순번으로 최신 여부 판단',
            details: ['활성 요청의 더 큰 순번만 반영해 오래된 샘플의 덮어쓰기와 완료 요청 재활성화 방지'],
          },
        ],
      },
    ],
    result: {
      outcome: '같은 Trace의 요청을 개별 추적하고, 상세 수집 상한에 도달해도 활성 목록 유지',
      evidence: '고객사 운영 환경 배포 · Agent·JDBC 통합 테스트에서 요청 2건을 개별 갱신·종료하고, 상세 수집을 1건으로 제한했을 때도 활성 목록 2건 유지 확인',
    },
  },
};
