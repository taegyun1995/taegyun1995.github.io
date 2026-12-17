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
    summary: '같은 결제의 승인과 취소가 겹쳐도 최신 결제 상태에 맞게 주문을 처리하고, PG 승인 후 주문 저장에 실패하면 보상 취소하도록 구현',
    problem: [
      '같은 결제에 승인 요청이 겹치면 주문과 포인트가 두 번 반영될 수 있었고, 취소 요청도 같은 결제 상태를 갱신했음',
      '결제 상태·주문·포인트는 함께 확정해야 했고, 외부 PG 승인은 DB 롤백으로 되돌릴 수 없었음',
      'PG 응답이 지연돼도 DB 락과 커넥션 점유 시간이 길어지지 않도록 해야 했음',
    ],
    role: 'PortOne 승인·취소 연동, PG 승인 금액과 주문 금액 대조, PayPal 웹훅 서명 검증, 결제·주문·포인트 반영 구현',
    decisionGroups: [
      {
        decisions: [
          {
            title: '대안 1. 상태 조건을 이용한 원자적 갱신',
            rationale: 'UPDATE의 WHERE 절에 기대 상태를 넣으면 별도 잠금 조회 없이 한 요청만 상태를 바꿀 수 있습니다. 갱신이 0건이면 상태를 다시 읽어 중복 승인인지, 취소가 먼저 끝났는지 판단해야 합니다.',
          },
          {
            title: '대안 2. 결제 행 비관적 락 (채택)',
            rationale: '승인과 취소 모두 같은 결제 행을 잠근 뒤 최신 상태를 읽어 기존 처리 규칙을 적용합니다. 같은 결제의 다른 요청은 대기하므로 PG 호출은 트랜잭션 밖에서 끝내고 내부 상태 확인과 저장에만 락을 사용했습니다.',
          },
          {
            title: 'PG 승인 검증과 주문 확정의 트랜잭션 분리',
            rationale: 'PG 거래와 주문 금액을 대조한 뒤 결제 상태·주문·포인트를 한 트랜잭션에서 커밋했습니다. 주문 저장에 실패하면 PG에 승인 취소를 요청하고, 취소에 실패하면 PG를 다시 조회해 아직 승인 상태인 건만 재요청했습니다.',
            details: ['후속 개발에서 승인·취소 요청을 저장하고 PG 상태로 복구. PayPal은 3시간 안에 같은 멱등 키와 본문으로 재요청'],
          },
        ],
      },
    ],
    result: {
      outcome: 'EasyPay·PayPal 연동과 중복 반영 방지, 저장 실패 시 보상 취소를 운영에 반영했습니다. 후속 PG 스텁 통합 테스트에서는 중복 승인 요청에 주문 완료와 적립이 각각 1건이었습니다. 주문 확정이 앞선 경우 취소 요청 0회, 결제 취소가 앞선 경우 적립 0건을 확인했습니다.',
    },
  },
  '/portfolio/#domain-migration': {
    summary: 'API URL과 DB 구조를 유지하기 위해 코드 이동 범위를 패키지 경로와 import로 제한',
    problem: [
      'api와 domain 패키지에 흩어진 코드를 도메인별 패키지로 옮겨야 했는데, 도메인마다 엔티티 관계와 외부 의존, 테스트 범위가 달랐음',
      '같은 구조 문제를 도메인마다 다르게 판단하면 옮긴 도메인끼리 구조가 어긋날 수 있었음',
    ],
    role: '의존성 분석에 쓰는 AI 에이전트 스킬과 이전 규칙을 만들고, 이동 계획 검토부터 코드 이전과 빌드·테스트 검증까지 수행',
    decisionGroups: [
      {
        decisions: [
          {
            title: '분석은 서브 에이전트가 읽기 전용으로 병렬 수행',
            rationale: '엔티티, 이 도메인을 참조하는 코드, 이 도메인이 참조하는 도메인, API, 테스트, 경계 위반, 이동 부작용의 7개 관점을 읽기 전용 에이전트가 하나씩 맡아 분석하고, 결과를 합쳐 이동 계획을 제안',
          },
          {
            title: '규칙에 있는 판단은 자동, 애매한 판단과 실행은 사람이',
            rationale: '폴더 구조처럼 이미 정해 둔 것은 근거가 된 규칙을 밝혀 바로 적용하고, 규칙에 없는 구조 판단은 사람에게 묻고, 파일 이동과 이슈 등록, PR은 사람이 승인',
          },
          {
            title: '기존 패키지 참조 검사와 빌드·테스트로 검증',
            rationale: '경로와 import를 바꿔도 API URL, 로직, DB 구조가 유지되도록 범위를 정함. 이전 경로와 패키지 참조가 0건인지 확인한 뒤 REST Docs를 포함한 전체 빌드와 테스트를 실행',
            details: [
              '스킬을 만들며 옮긴 첫 도메인은 4일이 걸렸고, 이후에는 하루에 완료한 도메인도 있었음',
              '공유 보안 설정의 인증 예외 경로를 지웠다가 다른 도메인 테스트 컨트롤러 7개가 인증을 요구하게 된 뒤, 공유 설정도 소유 확인 대상으로 규칙에 추가',
            ],
          },
        ],
      },
    ],
    result: {
      outcome: '이전한 12개 도메인에서 기존 패키지 참조 0건을 확인하고 전체 빌드·테스트를 통과. 테스트를 보강한 file 도메인의 라인 커버리지 43% → 89.5%',
    },
  },
  '/portfolio/#external-integrations': {
    summary: '생산 관리 시스템(MES)의 생산 상태와 택배 송장 서비스(GoodsFlow)의 배송 상태를 ODS의 공정 이력으로 연결',
    problem: [
      '생산 완료 뒤 출고, 포장, 송장 발급, 배송 완료까지를 MES, GoodsFlow 상태와 맞춰 ODS 공정으로 처리해야 했음',
      '한 병원으로 나가는 여러 장치가 포장 완료 시 품목마다 따로 배송으로 생성됐음',
      '송장 주소를 출력할 때마다 병의원 정보에서 다시 조회해, 주소가 바뀌면 결과도 달라졌음',
    ],
    role: 'MES와 GoodsFlow를 연동해 생산 계획 전달, 생산 시작·완료 수신, 송장 발급, 배송 상태 반영을 구현하고 출고, 포장, 배송 API 개발',
    decisionGroups: [
      {
        decisions: [
          {
            title: 'MES와 GoodsFlow 상태를 ODS 공정과 연동',
            rationale: 'MES에 생산 계획을 보내고 받은 생산 시작·완료로 공정 단계를 전환하며, 출고와 포장을 거쳐 GoodsFlow로 송장을 발급하고 GoodsFlow 웹훅으로 받은 배송 상태로 배송 완료까지 진행. 단계마다 공정 이력을 남김',
            details: ['로컬과 개발 환경에서는 MES를 실제로 호출하지 않고 요청만 로그로 남기도록 프로필로 분리'],
          },
          {
            title: '여러 품목을 배송 한 건으로 묶음',
            rationale: '포장 완료 시 품목마다 배송이 따로 생기던 문제를 고쳐 한 배송으로 묶음. 품목명은 품목별로 두고, 배송에는 "A품목 외 N건" 같은 대표 이름을 저장',
          },
          {
            title: '송장 주소를 등록 시점 값으로 고정',
            rationale: '송장 등록 시점에 병의원 배송지를 배송 건에 복사해, 이후 주소가 바뀌어도 이미 나간 배송 건의 주소는 그대로 유지',
          },
        ],
      },
    ],
    result: {
      outcome: '포장한 여러 품목을 배송 한 건으로 묶고, 발급된 송장의 주소는 등록 시점 값으로 보존. 생산 시작·완료부터 송장 발급과 배송 이력까지 ODS 공정에서 처리',
    },
  },
  '/portfolio/#process-modernization': {
    summary: '기존 공정 기록과 V1 API를 지원하는 동안 공정별 V2 모델을 도입하고 운영 데이터를 이관',
    problem: [
      '접수 조건, 보증 횟수, 상태 흐름이 공정마다 달라 정책이 바뀔 때마다 기본 공정에 모인 분기를 수정해야 했음',
      '공정별 모델로 전환하는 동안 기존 운영 데이터와 V1 API를 함께 지원해야 했음',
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
      outcome: '접수·보증 정책이 바뀌면 해당 공정 모델에서 수정할 수 있도록 분리. 운영 데이터 이관 후 미사용 V1 테이블 11개와 엔티티 18개, 관련 API 정리',
    },
  },
  '/portfolio/#query-performance': {
    summary: '월 조회의 날짜 조건과 복합 인덱스 순서를 조정해 측정 테이블 전체 스캔을 날짜 범위 조회로 개선',
    problem: [
      '해양 대기질 측정값이 5분마다 쌓여 월 12만 건 이상 적재됐고, 누적된 측정 데이터는 수백만 행에 달했음',
      '측정소와 지역을 조인하는 월 조회 쿼리가 운영 DB에서 한 번에 약 7분 40초 걸렸음',
    ],
    role: '실행계획과 WHERE 절을 대조해 병목을 찾고, 조회 조건과 기존 복합 인덱스의 컬럼 순서를 조정',
    decisionGroups: [
      {
        decisions: [
          {
            title: '측정 테이블을 전체 스캔하는 원인 확인',
            rationale: 'WHERE 절에서 측정 시각을 TO_CHAR로 연월 문자열로 바꿔 비교해 날짜 범위로 인덱스를 탐색하지 못했음',
          },
          {
            title: '연월 문자열 비교를 날짜 범위 조건으로 변경',
            rationale: '날짜 컬럼을 가공하지 않고 해당 월 1일부터 다음 달 1일 전까지의 범위로 직접 비교',
          },
          {
            title: '기존 복합 인덱스에서 날짜 컬럼을 맨 앞으로 이동',
            rationale: '월 조회는 날짜 범위로 먼저 좁혀야 읽는 행이 적었음',
            details: [
              '재현 시험에서 TO_CHAR 조건은 테이블 전체를 읽었고, 날짜 조건과 날짜 선두 인덱스를 함께 적용한 쿼리는 해당 월 범위만 읽음',
              '측정소를 앞에 둔 인덱스는 측정소마다 전체 기간을 훑은 뒤 날짜로 걸러내, 같은 월 조회에서 더 많은 행을 읽었음',
            ],
          },
        ],
      },
    ],
    result: {
      outcome: '운영 DB 월 조회 약 7분 40초 → 3.4초. 재현 시험의 평균 읽은 행 4,419,072 → 120,960',
    },
  },
  [`/portfolio/#${EZIS_APM_CASE_ID}`]: {
    summary: '진행 중인 요청의 최신 상태는 조회 서버에 전달하고, 완료 Span은 집계와 DB 이력에 남기도록 수집 경로를 분리',
    problem: [
      '자체 Agent의 HTTP와 JDBC 계측을 OpenTelemetry로 옮기는 작업이 진행 중이었음',
      '진행 중에는 요청 건수만 보였고, SQL은 요청이 끝나야, 스레드 스택은 10분마다 JVM 단위로만 볼 수 있었음',
      'JVM 50개에 각 평균 10 TPS(하루 약 4,300만 건)를 설계 기준으로 두고 완료 이력과 집계를 유지해야 했음',
    ],
    role: 'OpenTelemetry Agent 확장, Receiver의 시작·진행·완료 이벤트 처리, Queue 수신 개선과 조회 API 개발',
    decisionGroups: [
      {
        title: 'Agent에서 수집',
        decisions: [
          {
            title: '실행 중인 JDBC 호출을 원래 요청에 연결',
            rationale: 'JDBC가 다른 스레드에서 실행되고 스레드 풀도 재사용돼, 부모 Span을 따라가 원래 요청을 찾음',
          },
          {
            title: '대상 JVM 부담을 고려해 상세 수집에 상한 적용',
            rationale: '3초 이상 진행 중인 요청의 SQL과 스택을 3초마다 기본 30건까지 수집. 이전 전송이 끝나지 않았으면 이번 주기를 건너뜀',
          },
        ],
      },
      {
        title: 'APM 서버에서 처리',
        decisions: [
          {
            title: 'Queue 수신을 2ms 폴링에서 연결별 대기로 변경',
            rationale: '메시지별 ACK 대기로 Receiver에 적체가 쌓였음. Queue를 연결별 대기로 바꾸고 수신 스레드 수에 상한 적용',
          },
          {
            title: '진행 중 상태와 완료 이력의 처리 경로 분리',
            rationale: '최신 상태는 메모리에서 갱신해 조회 서버(WAS)로 보내고, 완료 Span만 완료 집계와 PostgreSQL 이력에 기록',
            details: ['늦게 도착한 스냅샷은 요청 키와 순번으로 걸러, 오래된 상세가 최신 값을 덮지 않게 함'],
          },
        ],
      },
    ],
    result: {
      outcome: '사내 부하 테스트(JVM 10개, 총 1,000 TPS)에서 개선 후 15분간 Receiver·Queue 폐기 0건. 기존 방식은 약 31초 만에 Receiver 폐기 49,428건으로 중단',
    },
  },
};
