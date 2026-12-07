export const EZIS_APM_CASE_ID = 'ezis-apm-active-requests';
export const EZIS_APM_PERIOD = '2026.01 - 현재';
export const ODS_FULFILLMENT_PERIOD = '2025.09 - 2025.11';

export const EZIS_APM_ACTIVE_REQUEST_FLOW = {
  kind: 'apm-active-request-flow',
  controller: {
    name: 'Main',
    detail: 'Receiver · Queue · WAS 기동·상태 관리',
  },
  agent: {
    name: 'OpenTelemetry Java Agent',
    detail: 'HTTP·JDBC 자동 계측',
    implementation: '활성 요청 · SQL·스레드 샘플러',
  },
  pipeline: [
    {
      name: 'Receiver',
      detail: 'OTLP 수신 · 상태·통계 처리',
      implementation: '이벤트 분기·요청 상태 갱신',
    },
    { name: 'Queue', detail: '내부 TCP 수신 · 이력 저장과 최신 상태 전달 분기' },
  ],
  outputs: [
    { channel: '이력 저장', name: 'PostgreSQL', detail: '완료 Span · Metric · Log 이력' },
    {
      channel: '실시간 조회',
      name: 'WAS',
      detail: '최근 상태 캐시 · HTTP API · WebSocket',
      implementation: '활성 요청 목록·상세 조회',
      destination: '운영 화면',
    },
  ],
  stages: [
    { phase: '시작', effect: '활성 목록 등록', agent: 'onStart에서 진입 Span의 시작 신호를 비동기 전송', server: 'Trace ID + Span ID로 진행 요청 등록' },
    { phase: '처리 중', effect: 'SQL·스레드 상태 갱신', agent: '별도 스케줄러에서 SQL·스레드 스냅샷 전송', server: '등록된 요청의 최신 순번만 상세에 반영' },
    { phase: '완료', effect: '목록에서 제거 · 완료 이력 저장', agent: 'BatchSpanProcessor로 완료 Span 전송', server: '활성 상태 제거 후 완료 집계와 이력에 반영' },
  ],
} as const;

const EZIS_APM_COMPARISON = {
  kind: 'request-count-comparison',
  caption: '같은 시험 입력에서 집계 결과 비교',
  beforeLabel: '변경 전',
  afterLabel: '변경 후',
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
      id: EZIS_APM_CASE_ID,
      navLabel: 'APM 요청 진단',
      context: '위데이터랩 · EZIS APM',
      period: EZIS_APM_PERIOD,
      title: 'EZIS APM OpenTelemetry 전환과 진행 중 요청 진단',
      summary:
        '앞서 시작된 OpenTelemetry 전환을 이어받아 APM의 수신·저장·조회 구조를 다시 설계했습니다. 그러면서 요청이 끝난 뒤에야 보이던 SQL과 스레드를 운영자가 실행 중인 요청 단위로 볼 수 있도록, Agent의 수집부터 서버의 조회까지 연결했습니다.',
      problemLabel: '설계 과제',
      problem:
        '기존 자체 에이전트는 Java 약 5만 6천 줄 규모였고, 그중 HTTP와 JDBC 계측만 약 4,900줄이었습니다. 소규모 팀이 이 코드를 계속 직접 유지하기 어려워, 제가 합류하기 전인 2025년 7월부터 기본 계측을 OpenTelemetry로 옮기는 전환이 시작됐습니다. 기존 APM에서는 실행 중인 요청의 건수만 보였고, SQL은 요청이 끝난 뒤에야 조회됐으며, 스레드 스택은 10분마다 JVM 전체로만 수집돼 어느 요청의 것인지 알 수 없었습니다. 설계 기준은 JVM 50개, 평균 10 TPS로 하루 약 4,300만 건의 거래였습니다. 또 완료된 요청의 추적 이력과 집계는 기존대로 유지하면서, 운영 화면에는 아직 끝나지 않은 요청의 최신 상태도 보여줘야 했습니다. 이를 위해 OpenTelemetry 수집 경로에서 요청의 시작, 진행, 완료 이벤트를 구분하고, 수신, 저장, 조회 단계가 각각 무엇을 맡을지 정해야 했습니다.',
      role:
        '기획 1명, 백엔드 2명, 프론트엔드 1명으로 구성된 소규모 조직에서, 앞서 시작된 전환을 이어받아 수신 서버(Receiver), Queue, 조회 서버(WAS), PostgreSQL로 이어지는 데이터 흐름을 다시 설계했습니다. 진행 중 요청 진단 기능에서는 Java Agent 확장과 샘플러, 수신 서버의 상태 처리, 조회 서버의 활성 요청 목록과 상세 조회를 직접 구현했습니다.',
      decisionGroups: [
        {
          title: 'Agent 설계',
          decisions: [
            {
              title: 'EZIS 진단은 OTel Agent 확장으로 구현',
              detail: '기본 HTTP와 JDBC 계측은 OpenTelemetry 자동 계측을 그대로 쓰고, OTel에 없는 EZIS만의 기능인 진행 중 요청 추적은 Agent 확장으로 구현했습니다. 또 JDBC Span의 이전 SQL 속성과 새 SQL 속성을 모두 처리했습니다.',
            },
            {
              title: '수집 건수와 전송 크기에 상한 설정',
              detail: '대상 JVM에 부담을 주지 않도록 수집량에 상한을 뒀습니다. 3초 이상 실행 중인 요청의 상세를 3초마다 기본 30건까지만 수집하고, 직전 전송이 끝나지 않았으면 그 주기는 건너뜁니다. OTLP 배치는 gRPC 수신 크기 제한에 맞춰 압축 전 4 MiB 이하로 나눠 보냈습니다.',
            },
            {
              title: '실행 중인 JDBC 호출을 원래 요청에 연결',
              detail: '스레드 풀은 스레드를 재사용하고 JDBC가 다른 스레드에서 실행될 수도 있어서, 부모 Span 문맥으로 JDBC 호출을 원래 요청에 연결하고 실제로 실행 중인 스레드의 스택을 조회했습니다. CPU 시간 차이는 같은 요청이 연속으로 스레드를 점유한 샘플에서만 계산했고, SQL 텍스트는 마스킹 설정이 켜져 있을 때만 마스킹된 형태로 포함했습니다.',
            },
          ],
        },
        {
          title: 'APM 서버 설계',
          decisions: [
            {
              title: '진행 중 상태와 완료 이력의 처리 경로 분리',
              detail: '진행 상태가 기존 완료 집계에 섞이지 않도록, 기존 OTLP 경로에서 시작, 진행, 완료 이벤트를 따로 처리했습니다. 시작 이벤트는 활성 목록에 등록하고, 진행 이벤트는 메모리의 최신 상세를 갱신해 조회 서버로 전달합니다. 완료 Span이 오면 해당 요청을 활성 목록에서 빼고 완료 집계와 PostgreSQL 이력에 반영했습니다.',
            },
            {
              title: '요청 키와 샘플 순번으로 역순 도착 처리',
              detail: '한 Trace에 여러 요청이 속할 수 있어서 Trace ID와 진입 Span ID를 함께 요청 키로 썼습니다. 데이터는 도착 순서가 뒤바뀔 수 있으므로, 활성 목록에 남아 있는 요청에 대해 더 큰 샘플 순번만 반영했습니다. 그래서 오래된 샘플이 최신 상세를 덮거나, 이미 끝난 요청이 다시 활성 상태가 되지 않습니다.',
            },
          ],
        },
      ],
      evidenceLabel: '검증 범위 (납품 전)',
      evidence:
        'EZIS APM은 아직 납품 전이고, 사내 테스트 서버에서 동작하고 있습니다. 직접 진행한 부하 테스트(2026년 10월, 단계별 180초)에서는 WAS 50대가 설계 기준 평균(500 TPS)의 2.5배인 약 1,250 TPS를 보내는 동안 초당 약 3,600개의 Span을 저장했고, 유실된 Span은 0건이었습니다. 실제 Agent와 JDBC를 연결한 통합 테스트에서는 같은 Trace 안의 요청 2건이 각각 갱신되고 종료되는 것을 확인했습니다. 상세 수집 상한을 1건으로 줄여도 활성 목록에는 2건이 그대로 남았습니다. 샘플러 회귀 테스트에서는 스냅샷 300개가 4 MiB 이하 배치로 나뉘어 테스트 exporter에 모두 전달됐습니다.',
      keywords: ['Java', 'OpenTelemetry Java Agent', 'OTLP', 'JDBC', 'WebSocket'],
      visualization: EZIS_APM_ACTIVE_REQUEST_FLOW,
    },
    {
      id: 'ezis-apm-request-metrics',
      navLabel: 'APM 지표 정합성',
      context: '위데이터랩 · EZIS APM',
      period: EZIS_APM_PERIOD,
      title: '내부 작업이 HTTP 요청 수에 섞이던 APM 집계 개선',
      summary:
        'HTTP 요청과 내부 작업을 구분해 요청 수를 바로잡으면서도, 추적 데이터는 빠짐없이 그대로 전달했습니다. 또 기존 처리 TPS에 유입 TPS와 오류율을 더해, 같은 5초 구간에서 함께 비교할 수 있게 했습니다.',
      problem:
        '부모 Span이 없는 이벤트를 서비스 진입으로 판단하면 내부 작업과 메시지 처리도 HTTP 요청으로 집계됐습니다. 반대로 부모가 있는 이벤트를 모두 제외하면 다른 서비스의 추적 정보를 이어받은 정상 요청까지 빠졌습니다.',
      role:
        'OpenTelemetry Java Agent 확장과 수신 서버에서 요청 판정과 진행 상태 처리를 고치고, 유입 TPS와 오류율을 집계해 조회까지 연결했습니다.',
      decisions: [
        {
          title: '서비스 요청 집계와 완료 추적 자료 전달을 분리',
          detail: '요청 수에는 서비스로 들어온 요청만 세도록, Agent와 수신 서버 양쪽에서 서버 진입 Span인지 판정했습니다. 다른 서비스에서 추적 정보를 이어받은 정상 요청도 여기에 포함했습니다. 내부 작업과 메시지 처리의 완료 Span은 집계에서 빼되, 기존 추적 자료 전달 경로로는 그대로 보냈습니다.',
        },
        {
          title: '같은 Trace 안에서도 진입 Span별로 진행 상태를 추적',
          detail: 'Trace ID와 진입 Span ID를 함께 써서 같은 Trace 안의 여러 요청을 구분했습니다. 완료 이벤트가 먼저 도착하면 완료 건수에는 반영하고, 활성 건수에서는 진행 상태에 등록된 요청만 뺐습니다.',
        },
        {
          title: '시작, 완료, 오류 건수를 같은 5초 구간에 집계',
          detail: '5초 구간마다 시작 건수와 완료 건수를 각각 5로 나눠 유입 TPS와 처리 TPS를 계산했습니다. 오류율은 완료가 있는 구간에서만 완료 대비 오류 비율로 발행하고, HTTP 4xx 건수는 별도 지표로 제공했습니다.',
        },
      ],
      evidenceLabel: '검증 범위 (납품 전)',
      evidence:
        '아직 납품 전이라 로컬과 격리 환경에서 검증했습니다. 같은 로컬 회귀 입력으로 수신 서버의 요청 집계, 응답 집계, 완료 Span 전달 건수를 대조했습니다. 추적 헤더가 있는 요청과 시작, 완료 이벤트의 도착 순서도 회귀 테스트로 확인했습니다. 5초 지표는 격리 환경에서 HTTP 조회 결과, WebSocket 이벤트, PostgreSQL 저장값이 서로 같은지 비교했습니다.',
      keywords: ['Java', 'OpenTelemetry', 'OTLP', 'WebSocket', 'PostgreSQL'],
      visualization: EZIS_APM_COMPARISON,
    },
    {
      id: 'payment-consistency',
      navLabel: '결제 정합성',
      context: '위데이터랩 · ODS',
      period: '2026.03 - 2026.05',
      title: 'PG 승인 후 저장 실패와 취소 응답 유실 대응',
      summary:
        'PortOne(EasyPay, PayPal) 결제 연동을 맡아 운영 서비스에 반영했습니다. 승인 웹훅과 취소 요청을 처리하기 전에 먼저 저장해 두어, 처리가 중간에 끊기거나 PG의 취소 응답이 유실돼도 다시 이어서 처리할 수 있게 했습니다.',
      problem:
        'PG 승인과 ODS 저장은 한 트랜잭션으로 묶을 수 없어서, PG에서는 승인됐는데 ODS 저장만 실패할 수 있었습니다. 취소도 마찬가지로, PG가 취소를 처리했더라도 응답이 유실되면 ODS에 남은 상태만으로는 실제로 취소됐는지 알 수 없었습니다.',
      role:
        'EasyPay와 PayPal 연동부터 결제 금액 검증, 주문과 포인트 반영, 실패했을 때의 처리까지 맡았습니다.',
      decisionGroups: [
        {
          title: '결제 승인 처리',
          decisions: [
            {
              title: 'PG 승인 검증과 ODS 내부 반영을 분리',
              detail: 'PG 승인은 DB 롤백으로 되돌릴 수 없습니다. 그래서 PG의 거래와 금액을 먼저 검증하고, 내부 반영은 TransactionTemplate로 따로 커밋했습니다. 승인 뒤 저장이 실패하면 보상 취소를 요청했고, PayPal 웹훅은 서명을 검증한 뒤에만 처리했습니다.',
            },
          ],
        },
        {
          title: '장애 뒤 재처리',
          decisions: [
            {
              title: 'EasyPay 승인 웹훅 재처리',
              detail: '내부 반영이 중간에 실패해도 다시 시작할 수 있도록 웹훅을 먼저 저장했습니다. 끝나지 않은 웹훅은 PG 승인 조회부터 다시 처리합니다. 이때 결제 행을 잠근 상태에서 최신 상태를 확인하고, 주문과 포인트 반영, 이벤트 완료 표시를 한 번에 커밋해 같은 웹훅이 여러 번 와도 한 번만 반영되게 했습니다.',
            },
            {
              title: 'EasyPay 사용자·관리자 취소 복구',
              detail: '응답이 오지 않았다고 취소가 실패했다고 볼 수는 없습니다. 그래서 PG를 호출하기 전에 취소 작업과 요청값을 저장해 두고, 재처리할 때는 PG의 거래 상태부터 조회했습니다. 이미 전체 취소됐으면 추가 요청 없이 결제와 주문 상태만 확정하고, 아직 승인 상태이면서 재시도 조건을 충족하면 저장해 둔 요청으로 다시 시도했습니다.',
            },
            {
              title: 'PayPal 관리자·보상 취소의 멱등 재처리',
              detail: '다시 보낸 취소 요청이 새로운 취소로 처리되지 않도록, 첫 PG 요청 전에 취소 작업과 멱등 키, 요청 본문을 저장했습니다. PortOne REST API V2는 멱등 키를 3시간 동안 보장하므로, 그 안에서는 같은 키와 본문으로 다시 요청했습니다. 3시간이 지나면 다시 요청하기 전에 PG의 취소 내역부터 확인했습니다. 관리자 취소가 확인되면 결제 정보, 취소 정보, 주문 상품 상태와 작업 완료를 한 번에 커밋했습니다. 이미 취소된 건을 추가 요청 없이 확정하는 경로는 PG HTTP 스텁 통합 테스트로 확인했습니다.',
            },
          ],
        },
      ],
      keywords: ['Spring Boot', 'PortOne', 'WebClient', 'TransactionTemplate', 'JPA Lock', 'Webhook'],
    },
    {
      id: 'process-modernization',
      navLabel: '교정 공정 전환',
      context: '위데이터랩 · ODS',
      period: '2025.12 - 2026.10',
      title: '교정 공정 3종의 접수·보증 규칙을 V2로 분리',
      summary:
        '기본 공정 한 곳에 쌓여 있던 조건 분기를 공정별 V2 모델로 옮겼습니다. 기존 데이터를 새 모델로 이관한 뒤에는 쓰지 않게 된 V1 구조를 제거했습니다.',
      problem:
        '추가 교정 공정 3종은 접수 조건, 보증 횟수, 이후 상태 흐름이 서로 달랐습니다. 이 차이가 모두 기본 공정 한 곳의 조건 분기로 쌓여 있었고, 기존 운영 데이터와 V1 API를 유지하면서 구조를 바꿔야 했습니다.',
      role:
        '추가 교정 공정 3종의 상태 흐름을 정리하고, V2 엔티티와 사용자용, 관리자용 API, DB 마이그레이션을 구현했습니다.',
      decisions: [
        {
          title: '공정마다 상태와 진입 조건을 별도로 관리',
          detail: '공정마다 접수 조건과 보증 횟수가 달라서, 기본 공정에 분기를 더 늘리는 대신 접수와 보증 규칙을 공정별 모델로 옮겼습니다. 치료계획서와 생산계획 API도 각 공정의 상태 흐름에 맞춰 나눴습니다.',
        },
        {
          title: '새 공정 모델에 맞춰 기존 데이터 이관',
          detail: '기존 공정 기록을 새 모델에서 이어 쓸 수 있도록 공정별 V2 모델을 먼저 구현하고, 기존 데이터를 해당 모델로 옮겼습니다. 이관이 끝난 뒤 쓰지 않게 된 V1 API와 저장 구조를 정리했습니다.',
        },
        {
          title: '단일 배포 안에서 도메인 패키지 경계를 정리',
          detail: '파일, 병원, 계약처럼 레이어별로 흩어져 있던 코드를 도메인별 패키지로 옮겼습니다. 배포는 하나로 유지하고, 모듈 사이의 경계는 코드 규칙과 리뷰로 지켰습니다.',
        },
      ],
      evidenceLabel: '검증과 정리',
      evidence:
        '공정별 주요 상태 변경을 API 통합 테스트로 검증했습니다. 데이터 이관이 끝난 뒤에는 쓰지 않는 V1 테이블 11개와 엔티티 18개, 관련 API를 제거했습니다.',
      keywords: ['Spring Boot', 'JPA', 'Flyway', 'Domain Modeling', 'Modular Monolith'],
    },
    {
      id: 'external-integrations',
      navLabel: '풀필먼트',
      context: '위데이터랩 · ODS',
      period: ODS_FULFILLMENT_PERIOD,
      title: '생산·배송 수작업 자동화와 풀필먼트 분리',
      summary:
        '담당자가 직접 입력하던 생산 상태와 송장 발급·배송 추적을, MES 생산 콜백과 GoodsFlow 연동으로 자동화했습니다. 이후 여러 서비스에 흩어져 있던 출고, 포장, 송장, 배송의 상태 관리와 조회를 풀필먼트 모듈 하나로 옮겼습니다. 2026년 7~10월에는 매달 200건 이상의 배송이 이 흐름으로 완료됐습니다.',
      problem:
        '생산 진행 상태와 송장 발급, 배송 상태는 담당자가 직접 입력하고 확인했습니다. 또 출고, 포장, 송장, 배송 처리가 공정 서비스와 배송 서비스에 흩어져 있었습니다. 이를 옮기면서도 기존 API와 DB 스키마, 여러 배송 계획이 같은 배송 건을 함께 쓰는 구조는 그대로 유지해야 했습니다. 또 장치 하나의 배송이 끝나도 다른 장치의 배송이나 보증 기간이 남아 있으면 환자 공정을 끝내면 안 됐고, 출고나 포장 요청이 동시에 들어와도 후속 계획과 이력은 한 건씩만 만들어져야 했습니다.',
      role:
        'GoodsFlow 송장 발급과 배송 추적 연동, MES 생산 콜백을 구현했습니다. 이후 출고, 포장, 배송 모듈의 경계를 설계하고 코드를 옮겼습니다.',
      decisionGroups: [
        {
          title: '외부 생산·배송 연동',
          decisions: [
            {
              title: 'MES 생산 진행과 GoodsFlow 배송 상태를 ODS에 반영',
              detail: '생산과 배송은 외부 시스템에서 진행되므로, MES의 생산 콜백과 GoodsFlow의 배송 웹훅, 배송 추적 응답을 ODS 상태로 변환했습니다. 발송 당시의 수취 주소와 배송 이력도 저장해, 담당자가 지난 배송 상태를 나중에 확인할 수 있게 했습니다.',
            },
          ],
        },
        {
          title: '풀필먼트 모듈 설계',
          decisions: [
            {
              title: '포장 완료와 배송 계획 생성을 첫 이전 단위로 선정',
              detail: '옮기기 전에 기존 API와 JPA 연관 관계, 테스트부터 확인했습니다. 포장 완료와 그 직후의 배송 계획 생성은 한 트랜잭션으로 반영되므로 첫 단위로 함께 옮기고, 이후 출고, 송장, 배송으로 범위를 넓혔습니다. 단계마다 이전 전후의 API 응답과 DB 상태를 회귀 테스트로 비교해 동작이 같은지 확인했습니다.',
            },
            {
              title: '배송 상태와 환자 공정의 완료 판단을 분리',
              detail: '공정 완료는 배송 하나만 보고 정할 수 없고, 남은 장치의 배송과 보증 기간까지 봐야 합니다. 그래서 출고, 포장, 송장, 배송 데이터와 관리자 조회는 풀필먼트로 옮기되, 풀필먼트는 생산계획 ID로 배송 완료 결과만 전달하게 했습니다. 완료 여부는 환자 공정이 필요한 장치의 배송과 보증 기간을 확인해 판단합니다.',
            },
            {
              title: '생산 전달을 취소해도 다른 배송 계획을 보존',
              detail: '여러 생산계획이 배송 건 하나를 함께 쓸 수 있습니다. 그래서 송장 출력 전에 생산 전달을 취소하면 해당 생산계획의 출고, 포장, 배송 계획만 정리했습니다. 다른 계획이 아직 같은 배송 건을 쓰고 있으면 배송 건을 남기고, 마지막 계획까지 취소됐을 때만 배송 건을 삭제했습니다.',
            },
            {
              title: '동시 출고·포장 요청에서도 후속 계획을 한 번만 생성',
              detail: '동시에 들어온 요청이 같은 상태를 읽으면 둘 다 다음 단계로 넘어갈 수 있었습니다. 그래서 대기 상태인 행만 조건부로 갱신하고, 상태 변경에 성공한 요청만 후속 계획과 공정 이력을 한 트랜잭션에서 저장했습니다. MariaDB에서 동시 요청을 재현해 포장 대기, 배송 계획, 이력이 각각 한 건씩만 생성되는 것을 확인했습니다.',
            },
          ],
        },
        {
          id: 'goodsflow-circuit-breaker',
          title: 'GoodsFlow 출고지 조회 장애 대응',
          visualization: {
            kind: 'request-count-comparison',
            caption: '연속 503에 대한 외부 전송 비교',
            beforeLabel: '타임아웃만',
            afterLabel: '서킷브레이커 추가',
            input: '로컬 HTTP 스텁 · 구성별 순차 요청 20건 · 타임아웃 500ms · 연속 실패 3회 기준',
            counts: [
              { label: 'GoodsFlow로 전송', before: 20, after: 3 },
              { label: '전송 전 차단', before: 0, after: 17 },
            ],
          },
          decisions: [
            {
              title: '타임아웃으로 대기를 제한하고, 연속 실패가 쌓이면 전송을 차단',
              detail: '타임아웃은 느린 응답을 기다리는 시간만 줄여 줍니다. 503이 바로 돌아오는 동안에는 뒤이은 조회가 계속 외부로 나갔습니다. 그래서 5xx 응답과 타임아웃을 세는 서킷브레이커를 ODS HTTP 클라이언트에 추가해 운영에 적용했습니다. 로컬 스텁에 연결해 타임아웃만 둔 구성과 비교했고, 400 응답이 이어질 때는 회로가 열리지 않는 것도 확인했습니다.',
            },
            {
              title: '첫 복구 호출만 허용하고 늦게 도착한 이전 결과는 제외',
              detail: '상태 전환은 Java로 직접 구현했습니다. 회로가 열릴 때마다 상태 번호를 올리고, 호출을 허용할 때 그 번호를 함께 기록했습니다. 결과가 돌아왔을 때 지난 번호의 결과면 건너뛰어, 뒤늦게 도착한 실패가 이미 복구된 회로를 다시 열지 않게 했습니다. 차단이 끝나는 순간 요청 20건이 동시에 와도 한 건만 복구 확인에 들어가는 것은 모듈 테스트로 검증했습니다.',
            },
            {
              title: '외부 요청을 줄이는 대신 복구 확인까지 차단 유지',
              detail: '대신 치르는 비용도 있습니다. 스텁을 정상 응답으로 바꾸자 타임아웃만 둔 구성은 바로 다음 조회에서 성공했지만, 회로를 둔 구성은 실험에서 정한 5초가 지날 때까지 요청을 거절했습니다. 첫 복구 호출이 성공한 뒤에야 정상 처리로 돌아왔습니다.',
            },
          ],
        },
      ],
      keywords: ['GoodsFlow', 'MES', 'MariaDB', 'JPA', 'Webhook', 'Modular Monolith'],
    },
    {
      id: 'query-performance',
      navLabel: '조회 성능 개선',
      context: '지오아이티 · 운영 서비스',
      period: '2024.04',
      title: '해양 대기질 월 조회, 약 7분 40초 → 3.4초',
      summary:
        '해양 대기질 월 조회의 실행계획을 보니 측정 테이블이 조인마다 반복해서 전체 스캔되고 있었습니다. TO_CHAR로 연월을 비교하던 조건을 날짜 범위 조건으로 바꾸고, 복합 인덱스의 날짜 컬럼을 맨 앞으로 옮겨 쿼리 실행 시간을 약 7분 40초에서 3.4초로 줄였습니다.',
      problem:
        '해양 대기질 데이터는 5분마다 쌓여 한 달에 평균 12만 건이 넘었고, 측정 테이블은 수백만 행이었습니다. 측정소, 지역과 조인하는 월 조회 쿼리는 한 번 실행에 약 7분 40초가 걸렸습니다. 기존 쿼리는 같은 달의 측정값을 찾으려고 WHERE 절에서 측정 시각을 TO_CHAR로 연월 문자열로 바꿔 비교하고 있었습니다.',
      role:
        '실행계획과 WHERE 절을 대조해 월 조회의 병목을 찾았습니다. 조회 조건을 고치고 기존 복합 인덱스의 컬럼 순서를 조정했습니다.',
      decisions: [
        {
          title: '실행계획에서 조인마다 반복되는 Full Table Scan 확인',
          detail: '운영 DB의 실행계획을 보니 측정 테이블이 측정소, 지역 조인의 안쪽에서 매번 전체 스캔되고 있었습니다. 날짜 컬럼이 들어간 복합 인덱스가 있는데도 쓰이지 않았고, WHERE 절을 살펴 날짜 컬럼에 씌운 TO_CHAR 조건이 원인임을 찾았습니다.',
        },
        {
          title: '연월 문자열 비교를 날짜 범위 조건으로 변경',
          detail: '같은 월 범위를 유지하면서 인덱스를 쓸 수 있도록, 날짜 컬럼을 변환하지 않고 "월 시작 이상, 다음 달 시작 미만"으로 비교했습니다.',
        },
        {
          title: '기존 복합 인덱스의 날짜 컬럼을 선두로 재배치',
          detail: '월 조회에서 날짜 범위로 먼저 좁힐 수 있도록 기존 복합 인덱스의 맨 앞에 날짜 컬럼을 두었습니다.',
        },
      ],
      evidenceLabel: '운영 개선 결과',
      evidence: '운영 DB에서 월 조회 쿼리의 실행 시간이 459,532ms(약 7분 40초)에서 3.4초로 줄었습니다.',
      executionPlan: {
        title: '실행계획 재현 · MariaDB 11.6 (운영 DB와 같은 MySQL 계열)',
        dataset:
          '측정소 14곳의 5분 간격 데이터를 3년치 생성해 총 4,419,072행으로 구성했습니다. 이 중 조회 대상 한 달은 120,960행입니다. 측정 데이터, 측정소, 지역을 조인하고 4개 지역을 포함해 조회했습니다.',
        rows: [
          {
            predicate: "TO_CHAR(m.measured_at, 'YYYY-MM') = '2024-06'",
            index: '보조 인덱스 없음',
            access: 'ALL',
            scanned: '4,419,072',
            matched: '120,960 (2.74%)',
          },
          {
            predicate: "TO_CHAR(m.measured_at, 'YYYY-MM') = '2024-06'",
            index: '(measured_at, station_id)',
            access: 'ALL',
            scanned: '4,419,072',
            matched: '120,960 (2.74%)',
          },
          {
            predicate: "m.measured_at >= '2024-06-01' AND m.measured_at < '2024-07-01'",
            index: '(measured_at, station_id)',
            access: 'range',
            scanned: '120,960',
            matched: '120,960',
          },
          {
            predicate: "m.measured_at >= '2024-06-01' AND m.measured_at < '2024-07-01'",
            index: '(station_id, measured_at)',
            access: 'ref · 측정소별',
            scanned: '315,648 / 측정소',
            matched: '8,640 / 측정소',
          },
        ],
        interpretation:
          'ANALYZE FORMAT=JSON의 access_type과 실제 행 수를 읽었습니다. 함수 조건은 access_type=ALL, r_rows=4,419,072였고 r_filtered는 약 2.74%라 날짜 조건을 통과한 행은 120,960건이었습니다. 날짜 선두 인덱스가 있어도 TO_CHAR를 유지하면 재현 환경에서는 ALL이 계속됐습니다. 날짜 범위 조건과 날짜 선두 인덱스를 함께 적용하자 access_type=range, r_rows=120,960으로 바뀌었습니다. 측정소 선두 인덱스는 조인 키로 ref 접근했지만, 전체 지역의 월을 조회하는 이 모델에서는 측정소마다 과거 인덱스 항목을 먼저 읽었습니다.',
        limitation:
          '표의 실행계획과 행 수는 가정 데이터에서 전체 지역의 한 달을 조회한 결과입니다. 재현은 인덱스 사용 여부와 읽는 행 수를 확인하기 위한 것이며, 실행 시간은 운영 DB 측정값을 기준으로 합니다. 특정 지역이나 측정소로 조회 대상을 좁히면 적합한 인덱스 순서가 달라질 수 있습니다.',
      },
      keywords: ['SQL 실행 계획', '복합 인덱스'],
    },
  ],
  additionalWork: [
    {
      context: '위데이터랩 · ODS',
      title: '관리자·사용자 채팅 API 구축',
      description:
        '일반 채팅방과 업무 채팅방을 모델링하고, 메시지, 읽음 상태, 파일 첨부, 검색과 페이징, 접근 권한까지 포함한 API를 구현했습니다.',
      keywords: ['Spring Data JPA', 'QueryDSL', 'REST Docs', 'Authorization'],
    },
    {
      context: '위데이터랩 · ODS',
      title: '콘텐츠·알림 다국어 기반 구축',
      description:
        '콘텐츠별 번역 모델과 언어 선택 규칙을 구현하고, 같은 기준을 이메일과 SMS 알림에도 적용했습니다.',
      keywords: ['i18n', 'Locale Resolver', 'JPA', 'Validation'],
    },
    {
      context: '위데이터랩 · ODS',
      title: 'JPA Over-fetch 조회 경량화',
      description:
        '공정 엔티티 전체를 불러오던 조회 경로를 프로젝션과 lookup resolver로 나눠, 필요한 정보만 조회하게 했습니다.',
      keywords: ['JPA', 'Projection', 'QueryDSL'],
    },
    {
      context: '위데이터랩 · ODS',
      title: '대용량 엑셀 다운로드 개선',
      description:
        '공정 현황 엑셀 다운로드에 SXSSFWorkbook 스트리밍 작성과 다국어 헤더, 최대 행 수 검증을 적용해 다운로드를 안정화했습니다.',
      keywords: ['Apache POI', 'SXSSFWorkbook', 'QueryDSL'],
    },
    {
      context: '지오아이티 · 운영 서비스',
      title: '고정 IP 제약 외부 API 연동',
      description:
        '고정 IP만 허용하는 외부 API를 연동할 수 있도록 Spring Boot와 Netty로 프록시 통신 구조를 구축했습니다.',
      keywords: ['Spring Boot', 'Netty', 'Proxy'],
    },
  ],
} as const;
