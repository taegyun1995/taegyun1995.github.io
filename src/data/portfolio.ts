export const EZIS_APM_CASE_ID = 'ezis-apm-active-requests';

export const EZIS_APM_ACTIVE_REQUEST_FLOW = {
  kind: 'apm-active-request-flow',
  controller: {
    name: 'Main',
    detail: 'Receiver · Queue · WAS 기동·상태 관리',
  },
  pipeline: [
    {
      name: 'OTel Java Agent + EZIS 확장',
      detail: 'Trace 계측 · 진행 중 SQL/스레드 스냅샷',
      transport: 'OTLP/gRPC',
      implementation: '진행 스냅샷 확장·샘플러',
    },
    {
      name: 'Receiver',
      detail: '수신 · 변환 · 요청별 상태·통계 처리',
      transport: '내부 TCP 메시지',
      implementation: '이벤트 분기·요청 상태 갱신',
    },
    { name: 'Queue', detail: '메시지별 저장·실시간 전달 분기' },
  ],
  outputs: [
    { channel: '이력 저장', name: 'PostgreSQL', detail: '완료 Span · Metric · Log 이력' },
    {
      channel: '실시간 조회',
      name: 'WAS',
      detail: '최근 상태 캐시 · HTTP API · WebSocket',
      implementation: '활성 요청 목록·상세 조회',
      destination: { name: '운영 화면', detail: '이력 조회 · 실시간 상태 표시' },
    },
  ],
  stages: [
    { phase: '시작', agent: 'onStart에서 진입 Span의 시작 신호를 비동기 전송', server: 'Trace ID + Span ID로 진행 요청 등록' },
    { phase: '처리 중', agent: '별도 스케줄러에서 SQL·스레드 스냅샷 전송', server: '등록된 요청의 최신 순번만 상세에 반영' },
    { phase: '완료', agent: 'BatchSpanProcessor로 완료 Span 전송', server: '활성 상태 제거 후 완료 집계와 이력에 반영' },
  ],
} as const;

const EZIS_APM_COMPARISON = {
  kind: 'apm-request-comparison',
  input: '로컬 회귀 입력 · HTTP 요청 1건, 내부 작업·메시지 처리 2건',
  counts: [
    { label: 'HTTP 요청 시작 집계', before: 3, after: 1 },
    { label: 'HTTP 응답 집계', before: 3, after: 1 },
    { label: '완료 Span 전달', before: 3, after: 3 },
  ],
} as const;

export const PORTFOLIO = {
  cases: [
    {
      id: 'payment-consistency',
      navLabel: '결제 정합성',
      context: '위데이터랩 · ODS',
      period: '2026.03 - 2026.05',
      title: '승인된 결제가 내부 주문에 반영되지 않을 때',
      summary:
        'PG 승인 후 내부 저장이 실패하면 보상 취소를 요청하고, 검증 API와 웹훅이 동시에 도착해도 결제 상태를 한 번만 반영하도록 구현했습니다.',
      problem:
        '고객 결제는 PG에서 끝났어도 ODS 결제 기록은 DB 오류로 저장되지 않을 수 있었습니다. 정상 시에도 검증 API와 웹훅이 같은 결제 건을 동시에 처리할 수 있었습니다.',
      role:
        'PortOne EasyPay V1·PayPal V2 연동, 결제 검증, 내부 상태 반영과 실패 처리까지 담당했습니다.',
      decisions: [
        {
          title: 'DB 트랜잭션을 내부 결제 상태 반영에 한정',
          detail: 'PG 승인 호출이 끝나면 TransactionTemplate로 내부 DB 변경을 처리합니다. PG 승인과 내부 저장은 별개로 성공할 수 있어, 승인 후 저장 실패 시 PG에 보상 취소를 요청합니다.',
        },
        {
          title: '결제 건을 잠근 뒤 반영 여부를 다시 확인',
          detail: '웹훅 이벤트의 멱등성 검사와 결제 건의 비관적 락을 함께 적용했습니다. 잠금을 얻은 요청은 최신 상태를 다시 읽고 이미 처리된 결제라면 종료합니다. 같은 결제 건의 상태 쓰기는 순서대로 실행됩니다.',
        },
        {
          title: 'PG 규격은 연동 클라이언트에서 변환',
          detail: 'EasyPay와 PayPal 응답을 공통 결제 형식으로 변환해 금액·통화·소유권 검증과 내부 상태 반영을 한 흐름으로 유지했습니다. PayPal 웹훅은 서명을 검증한 뒤 처리합니다.',
        },
      ],
      evidenceLabel: '검증과 추적',
      evidence:
        '주요 결제 실패 시나리오를 통합 테스트로 검증했습니다. 요청, 비동기 실행, WebClient까지 MDC 추적 정보를 전달해 관련 로그를 한 요청으로 묶어 볼 수 있게 했습니다.',
      keywords: ['Spring Boot', 'PortOne', 'TransactionTemplate', 'JPA Lock', 'Webhook', 'MDC'],
    },
    {
      id: 'external-integrations',
      navLabel: '배송·생산 연동',
      context: '위데이터랩 · ODS',
      period: '2025.09 - 현재',
      title: '외부 배송·생산의 실제 진행 상태를 ODS에 반영',
      summary:
        'GoodsFlow와 MES에서 배송·생산의 진행 상태를 받아 ODS 운영 화면에서 확인할 수 있게 했습니다.',
      problem:
        '배송 등록이나 생산계획 전송이 수락돼도 배송·생산의 진행 상태는 이후에 바뀝니다. 두 시스템의 상태 규격이 달랐고, 배송 추적 조회는 일시적으로 실패할 수 있었습니다.',
      role:
        'GoodsFlow 배송 등록부터 송장·추적까지의 API와 MES 생산계획·상태 콜백을 연결하고 ODS 상태 매핑을 구현했습니다.',
      decisions: [
        {
          title: '요청 접수와 진행 상태를 구분',
          detail: '배송은 GoodsFlow 웹훅과 배송 추적 조회를 사용하고, 생산은 MES 상태 콜백으로 반영했습니다. 배송 추적은 일시적 오류에 한해 재시도했습니다.',
        },
        {
          title: '파트너별 규격과 내부 상태를 분리',
          detail: '각 파트너의 클라이언트와 상태 매핑을 별도로 뒀습니다. 파트너의 계약이 바뀌면 해당 연동 경계에서 수정할 수 있고, 시스템마다 매핑과 테스트를 유지해야 합니다.',
        },
      ],
      evidenceLabel: '운영에서 확인할 수 있는 것',
      evidence:
        '발송 당시 수취 주소와 배송 이력을 저장해 운영자가 과거 배송 정보를 확인할 수 있게 했습니다. MES가 돌려준 쉘별 생산 단계는 ODS 공정 상태에 반영했습니다.',
      keywords: ['GoodsFlow', 'MES', 'WebClient', 'Webhook', 'Retry'],
    },
    {
      id: 'process-modernization',
      navLabel: '교정 공정 전환',
      context: '위데이터랩 · ODS',
      period: '2025.12 - 2026.10',
      title: '운영 데이터를 유지하며 교정 공정 3종을 전환',
      summary:
        '기본 공정에 쌓인 분기를 공정별 V2 모델로 옮기고, 기존 데이터 이관을 마친 뒤 사용하지 않는 V1 구조를 정리했습니다.',
      problem:
        '추가 공정마다 접수 조건과 보증 횟수, 이후 상태 흐름이 달랐습니다. 기본 공정에 조건 분기가 쌓여 있었고, 기존 운영 데이터와 V1 API를 고려하면서 구조를 바꿔야 했습니다.',
      role:
        '추가 교정 공정 3종의 상태 흐름을 정리하고 V2 엔티티, 사용자·관리자 API와 DB 마이그레이션을 구현했습니다.',
      decisions: [
        {
          title: '공정마다 상태와 진입 조건을 별도로 관리',
          detail: '접수와 보증 규칙을 공정별 모델로 옮겼습니다. 치료계획서와 생산계획 API도 해당 공정의 상태 흐름에 맞춰 분리했습니다.',
        },
        {
          title: '전환 기간에 V1과 V2를 병행',
          detail: '신규 모델 도입, 기존 데이터 이전, 미사용 구조 제거를 단계로 나눴습니다. 전환 중에는 두 모델을 함께 관리해야 했습니다.',
        },
        {
          title: '단일 배포 안에서 도메인 패키지 경계를 정리',
          detail: '파일·병원·계약 등 레이어별로 흩어진 코드를 도메인별 패키지로 옮겼습니다. 각 모듈의 경계는 코드 규칙과 리뷰로 관리했습니다.',
        },
      ],
      evidenceLabel: '검증과 정리',
      evidence:
        '주요 상태 전이를 API 통합 테스트로 검증하고, 데이터 이전이 끝난 뒤 사용하지 않는 V1 API·엔티티·테이블을 제거했습니다.',
      keywords: ['Spring Boot', 'JPA', 'Flyway', 'Domain Modeling', 'Modular Monolith'],
    },
    {
      id: EZIS_APM_CASE_ID,
      navLabel: 'APM 전체 설계',
      context: '위데이터랩 · EZIS APM',
      period: '2026.11',
      title: 'EZIS APM 전체 아키텍처 설계와 실시간 요청 진단',
      summary:
        'Agent부터 Receiver·Queue·WAS·PostgreSQL까지 APM의 수집·처리·저장·조회 흐름을 설계했습니다. 그 구조에 진행 중 요청 진단을 더해 운영자가 요청 종료 전에 실행 중 SQL과 스레드 상태를 확인할 수 있게 했습니다.',
      problem:
        '기본 배치 프로세서는 종료된 Span을 내보냅니다. 완료 전 진단을 위해 JVM 계측 비용과 수신 크기를 제한하고, 스냅샷이 완료보다 늦게 도착해도 진행 상태가 어긋나지 않게 해야 했습니다.',
      role:
        'EZIS APM의 전체 구성요소와 데이터 흐름 설계를 주도했습니다. 진행 요청 진단에서는 Java Agent 확장·샘플러, Receiver의 이벤트 분기·상태 전이, 활성 요청 실시간 목록·상세 조회를 상세 설계하고 구현했습니다.',
      decisions: [
        {
          title: 'OTLP 메시지는 재사용하고 처리 계약을 구분',
          detail: '기존 OTLP 전송 경로에 진행 스냅샷을 추가하고 전용 속성으로 구분했습니다. Receiver는 시작을 목록에 등록하고 진행은 상세만 갱신합니다. 완료 Span만 종료 집계와 이력에 반영합니다.',
        },
        {
          title: 'Trace ID·Span ID와 샘플 순번으로 상태 전이를 보호',
          detail: '같은 Trace의 두 요청을 진입 Span별로 추적했습니다. Receiver는 활성 목록에 남아 있는 요청에 더 큰 순번의 샘플만 반영합니다. 완료 뒤 도착한 샘플은 목록을 다시 만들지 않습니다.',
        },
        {
          title: '샘플 적체보다 JVM 수집 비용과 전송 상한을 우선',
          detail: '3초마다 임계치를 넘긴 요청을 우선 수집합니다. 이전 전송이 남아 있으면 상세 갱신을 한 주기 늦춰 대기가 쌓이는 것을 막았습니다. gzip 배치는 압축 전 직렬화 크기 4 MiB를 기준으로 나눴습니다.',
        },
        {
          title: '스레드가 바뀌어도 JDBC 호출을 요청에 연결',
          detail: '부모 Span 문맥으로 실행 중 JDBC를 요청과 연결하고 실제 실행 스레드의 스택을 조회했습니다. 요청이 스레드를 소유하는 연속 샘플에서만 CPU 시간 차를 계산하고, SQL 텍스트는 마스킹이 켜진 경우에만 포함했습니다.',
        },
      ],
      evidenceLabel: '로컬 통합·회귀 검증',
      evidence:
        '실제 Agent·JDBC의 OTLP로 같은 Trace 안의 요청 2건이 각각 갱신·종료되는 것을 검증했습니다. 상세 수집 상한 1건에서도 활성 목록은 2건이었고, 샘플러 회귀에서는 300개 스냅샷을 4 MiB 이하 배치로 나눠 테스트 exporter에 모두 넘겼습니다.',
      keywords: ['Java', 'OpenTelemetry Java Agent', 'OTLP', 'JDBC', 'WebSocket'],
      visualization: EZIS_APM_ACTIVE_REQUEST_FLOW,
    },
    {
      id: 'ezis-apm-request-metrics',
      navLabel: 'APM 지표 정합성',
      context: '위데이터랩 · EZIS APM',
      period: '2026.11',
      title: '내부 작업이 HTTP 요청 수에 섞이던 APM 집계 개선',
      summary:
        'HTTP 요청과 내부 작업을 구분해 요청 수를 바로잡고, 추적 데이터는 그대로 전달했습니다. 기존 처리 TPS에 유입 TPS와 오류율을 추가해 같은 5초 구간에서 비교할 수 있게 했습니다.',
      problem:
        '부모 Span이 없는 이벤트를 서비스 진입으로 판단하면 내부 작업과 메시지 처리도 HTTP 요청으로 집계됐습니다. 반대로 부모가 있는 이벤트를 모두 제외하면 다른 서비스의 추적 정보를 이어받은 정상 요청까지 빠졌습니다.',
      role:
        'OpenTelemetry Java Agent 확장과 수신 서버의 요청 판정·진행 상태 처리를 수정하고, 유입 TPS와 오류율의 집계와 조회를 연결했습니다.',
      decisions: [
        {
          title: '서비스 요청 집계와 완료 추적 자료 전달을 분리',
          detail: 'Agent와 수신 서버 양쪽에서 서버 진입 Span을 판정하고, 원격 부모를 이어받은 정상 요청도 포함했습니다. 내부 작업과 메시지 처리의 완료 Span은 기존 추적 자료 전달 경로로 보냈습니다.',
        },
        {
          title: '같은 Trace 안에서도 진입 Span별로 진행 상태를 추적',
          detail: 'Trace ID와 진입 Span ID를 함께 사용해 같은 Trace의 여러 요청을 구분했습니다. 완료가 먼저 도착하면 완료 건수를 반영하고, 진행 상태에 등록된 요청만 활성 건수에서 뺐습니다.',
        },
        {
          title: '시작·완료·오류 건수를 같은 5초 구간에 집계',
          detail: '시작 건수와 완료 건수를 각각 5초로 나눠 유입 TPS와 처리 TPS를 계산했습니다. 오류율은 완료가 있는 구간에만 완료 대비 오류 비율로 발행하고, HTTP 4xx 건수는 별도 지표로 제공했습니다.',
        },
      ],
      evidenceLabel: '검증 범위',
      evidence:
        '동일한 로컬 회귀 입력으로 수신 서버의 요청·응답 집계와 완료 Span 전달 건수를 대조했습니다. 추적 헤더가 있는 요청과 시작·완료 도착 순서도 회귀 검사했고, 5초 지표는 격리 환경에서 HTTP 조회·WebSocket 이벤트·PostgreSQL 저장값을 비교했습니다.',
      keywords: ['Java', 'OpenTelemetry', 'OTLP', 'WebSocket', 'PostgreSQL'],
      visualization: EZIS_APM_COMPARISON,
    },
    {
      id: 'query-performance',
      navLabel: '조회 성능 개선',
      context: '지오아이티 · 운영 서비스',
      period: '2024.04',
      title: '해양 대기질 월 조회, 약 7분 40초 → 3.4초',
      summary:
        '월평균 12만 건 이상 적재되는 해양 대기질 월 조회에서 Full Table Scan과 날짜 조건의 인덱스 미사용을 확인했습니다. TO_CHAR 월 비교를 날짜 범위 조건으로 바꾸고 기존 복합 인덱스의 날짜 컬럼을 선두로 재배치해, 기록된 응답 시간을 459,532ms에서 3.4초로 줄였습니다.',
      problem: [
        '측정 데이터는 5분 간격으로 적재됐고 월평균 적재량은 12만 건 이상이었습니다.',
        '날짜 컬럼이 포함된 기존 복합 인덱스가 있었지만, WHERE 절에서 날짜 컬럼에 to_char를 적용한 조회는 기록된 실행 계획상 Full Table Scan으로 처리되고 인덱스를 사용하지 않았습니다.',
        '당시 왜 연·월 문자열 비교 방식을 선택했는지는 남은 기록으로 확인할 수 없습니다.',
      ],
      role: [
        '실행 계획과 날짜 조건을 함께 살펴 전체 스캔 원인을 확인했습니다.',
        '월 문자열 비교를 날짜 범위 조건으로 바꾸고, 기존 복합 인덱스의 날짜 컬럼을 선두 키로 재배치했습니다.',
      ],
      decisions: [
        {
          title: '기록된 실행 계획에서 Full Table Scan 확인',
          detail: 'WHERE 절에서 날짜 컬럼에 to_char를 적용해 연·월 문자열과 비교했고, 실행 계획에는 Full Table Scan과 날짜 인덱스 미사용이 기록돼 있었습니다.',
        },
        {
          title: '연·월 문자열 비교를 날짜 범위 조건으로 변경',
          detail: '날짜 컬럼을 to_char로 변환하는 월 비교를 날짜 범위 조건으로 바꿔, 날짜 컬럼에 함수를 적용하지 않고 인덱스가 월 범위를 탐색할 수 있는 형태로 수정했습니다.',
        },
        {
          title: '기존 복합 인덱스의 날짜 컬럼을 선두로 재배치',
          detail: '월 범위 조건에 맞춰 기존 복합 인덱스에서 날짜 컬럼을 선두 키로 옮겼습니다.',
        },
      ],
      evidenceLabel: '기록된 결과와 범위',
      evidence: [
        '기록된 조회 시간: 459,532ms(약 7분 40초) → 3.4초.',
        '당시 기록에서 확인되는 변경: 날짜 범위 조건으로 전환하고 기존 복합 인덱스의 날짜 컬럼을 선두로 재배치.',
        '원본 SQL·EXPLAIN 파일은 보존되지 않아 아래의 행 수와 상세 접근 방식은 MariaDB 11.6 가정 재현으로 구분했습니다.',
      ],
      executionPlan: {
        title: '실행계획 재구성 · MariaDB 11.6 가정 시나리오',
        assumptions: [
          '재현 DB는 MariaDB 11.6입니다. 당시 운영 DB 종류와 버전은 기록에 없습니다.',
          '14개 측정소 × 5분 간격 × 3년으로 4,419,072행을 만들고, 30일 조회 범위에 120,960행을 구성했습니다.',
          '측정 데이터 → 측정소 → 지역 조인과 4개 지역별 집계는 계획 비교를 위한 가정입니다.',
        ],
        scenarios: [
          {
            title: 'TO_CHAR 조건 · 보조 인덱스 없음',
            predicate: "TO_CHAR(m.measured_at, 'YYYY-MM') = '2024-06'",
            index: '보조 인덱스 없음',
            access: 'ALL',
            scanned: '4,419,072',
            matched: '120,960 (2.74%)',
            finding: '측정 테이블 전체를 읽고 월 조건에 해당하는 행만 남았습니다.',
          },
          {
            title: 'TO_CHAR 조건 · 날짜 선두 인덱스 추가',
            predicate: "TO_CHAR(m.measured_at, 'YYYY-MM') = '2024-06'",
            index: '(measured_at, station_id)',
            access: 'ALL',
            scanned: '4,419,072',
            matched: '120,960 (2.74%)',
            finding: '날짜 선두 인덱스가 있어도 함수 조건이 남아 전체 스캔이 유지됐습니다.',
          },
          {
            title: '날짜 범위 조건 · 날짜 선두 인덱스',
            predicate: "m.measured_at >= '2024-06-01' AND m.measured_at < '2024-07-01'",
            index: '(measured_at, station_id)',
            access: 'range',
            scanned: '120,960',
            matched: '120,960',
            finding: '날짜 범위로 인덱스를 탐색해 조회 월의 행만 읽었습니다.',
          },
          {
            title: '날짜 범위 조건 · 측정소 선두 인덱스',
            predicate: "m.measured_at >= '2024-06-01' AND m.measured_at < '2024-07-01'",
            index: '(station_id, measured_at)',
            access: 'ref · 측정소별',
            scanned: '315,648 / 측정소',
            matched: '8,640 / 측정소',
            finding: '측정소별 조인에는 접근했지만, 전체 지역 조회에서는 측정소마다 과거 행도 읽었습니다.',
          },
        ],
        reading: [
          'ANALYZE FORMAT=JSON의 access_type, r_rows, r_filtered를 확인했습니다.',
          'ALL · r_rows 4,419,072 · r_filtered 2.74%는 대부분의 과거 행을 읽은 뒤 월 조건으로 걸러냈다는 뜻입니다.',
          '날짜 범위 조건과 날짜 선두 복합 인덱스를 함께 적용한 재현에서는 range · r_rows 120,960으로 바뀌었습니다.',
          '측정소 선두 인덱스는 특정 측정소·지역을 좁히는 조건이 있을 때 선택이 달라질 수 있습니다. 재현 모델의 전체 지역 월 조회에서는 날짜 선두가 유리했습니다.',
        ],
        limitations: [
          '원본 SQL·EXPLAIN, 당시 DB 종류와 버전, 테이블 및 인덱스 전체 구성은 보존되지 않았습니다. 재현 표는 과거 운영 실행계획이 아닙니다.',
          '재현 행 수와 측정소·지역·조인 구조는 가정입니다. 운영 기록의 월평균 적재량은 12만 건 이상입니다.',
          '재현 환경의 실행시간은 캐시·환경 차이 때문에 운영 기록의 459,532ms → 3.4초와 비교하지 않았습니다.',
        ],
      },
      keywords: ['SQL 실행 계획', '복합 인덱스'],
    },
  ],
  additionalWork: [
    {
      context: '위데이터랩 · ODS',
      title: '관리자·사용자 채팅 API 구축',
      description:
        '일반·업무 채팅방을 모델링하고 메시지, 읽음 상태, 파일 첨부, 검색·페이징과 접근 권한을 포함한 API를 구현했습니다.',
      keywords: ['Spring Data JPA', 'QueryDSL', 'REST Docs', 'Authorization'],
    },
    {
      context: '위데이터랩 · ODS',
      title: '콘텐츠·알림 다국어 기반 구축',
      description:
        '콘텐츠별 번역 모델과 언어 선택 규칙을 구현하고 동일한 기준을 이메일·SMS 알림까지 적용했습니다.',
      keywords: ['i18n', 'Locale Resolver', 'JPA', 'Validation'],
    },
    {
      context: '위데이터랩 · ODS',
      title: 'JPA Over-fetch 조회 경량화',
      description:
        '복잡한 공정 엔티티 전체를 로딩하던 경로를 프로젝션과 lookup resolver로 분리하고, 필요한 정보만 조회하도록 개선했습니다.',
      keywords: ['JPA', 'Projection', 'QueryDSL'],
    },
    {
      context: '위데이터랩 · ODS',
      title: '대용량 엑셀 다운로드 개선',
      description:
        'SXSSFWorkbook을 활용한 스트리밍 작성, 다국어 헤더, 최대 행 검증을 적용해 공정 현황 다운로드를 안정화했습니다.',
      keywords: ['Apache POI', 'SXSSFWorkbook', 'QueryDSL'],
    },
    {
      context: '지오아이티 · 운영 서비스',
      title: '고정 IP 제약 외부 API 연동',
      description:
        '고정 IP 허용 정책에 대응하기 위해 Spring Boot와 Netty 기반 프록시 통신 구조를 구축했습니다.',
      keywords: ['Spring Boot', 'Netty', 'Proxy'],
    },
    {
      context: '지오아이티 · 협업 개선',
      title: '운영 회의록 대시보드 도입',
      description:
        '서비스 개선안과 진행 상태를 기록·공유하는 대시보드를 도입해 협업 과정의 정보 누락을 줄였습니다.',
      keywords: ['Dashboard', 'Workflow'],
    },
  ],
} as const;
