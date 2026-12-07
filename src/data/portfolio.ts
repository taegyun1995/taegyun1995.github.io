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
    implementation: '진행 중 요청 · SQL·스레드 샘플러',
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
      implementation: '진행 중 요청 목록·상세 조회',
      destination: '운영 화면',
    },
  ],
  stages: [
    { phase: '시작', effect: '진행 중 목록 등록', agent: 'onStart에서 진입 Span의 시작 신호를 비동기 전송', server: 'Trace ID + Span ID로 진행 중 요청 등록' },
    { phase: '진행 중', effect: 'SQL·스레드 상태 갱신', agent: '별도 스케줄러에서 SQL·스레드 스냅샷 전송', server: '등록된 요청의 최신 순번만 상세에 반영' },
    { phase: '완료', effect: '목록에서 제거 · 완료 이력 저장', agent: 'BatchSpanProcessor로 완료 Span 전송', server: '진행 중 목록에서 제거 후 완료 집계와 이력에 반영' },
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
      title: 'EZIS APM 진행 중 요청 진단과 수집 병목 개선',
      summary:
        '운영 화면에서 진행 중인 요청의 SQL과 스레드를 볼 수 있게 했습니다. 이미 시작된 OpenTelemetry 전환에 합류해, Agent가 모은 정보가 화면까지 가는 수신과 저장, 조회 구조를 다시 짰습니다.',
      problemLabel: '설계 과제',
      problem: [
        '요청이 진행 중일 때는 건수만 볼 수 있었습니다. SQL은 종료 뒤에야 보였고, 스레드 스택은 JVM 전체를 10분마다 수집해 어떤 요청에서 실행됐는지 찾기 어려웠습니다.',
        '기존 Agent의 Java 코드는 약 5만 6천 줄이었고 HTTP와 JDBC 계측만 약 4,900줄이었습니다. 이 코드를 계속 고쳐 쓰기가 부담스러워, 제가 합류하기 전부터 기본 계측을 OpenTelemetry로 옮기는 중이었습니다.',
        'JVM 50개가 각각 평균 10 TPS를 내는 환경을 기준으로 잡았습니다. 하루 약 4,300만 건의 요청 규모에서 기존 완료 이력과 집계를 유지하면서 진행 중인 요청의 최신 상태도 보여줘야 했습니다.',
      ],
      role:
        '기획 1명, 백엔드 2명, 프론트엔드 1명인 팀에서 전환을 이어받아 Receiver, Queue, 조회 서버(WAS), PostgreSQL 사이의 데이터 흐름을 다시 설계했습니다. 제가 직접 구현한 것은 Agent 확장과 샘플러, Receiver의 시작·진행·완료 처리, Queue 수신 방식 개선, 진행 중 요청의 목록과 상세 API입니다.',
      decisionGroups: [
        {
          title: 'Agent 설계',
          decisions: [
            {
              title: 'EZIS 진단은 OpenTelemetry Agent 확장으로 구현',
              detail: 'HTTP와 JDBC는 OpenTelemetry 자동 계측에 맡기고, EZIS의 진행 중 요청 추적만 Agent 확장에 넣었습니다. JDBC Span에서는 이전 SQL 속성과 새 SQL 속성을 모두 읽습니다.',
            },
            {
              title: '수집 건수와 전송 크기에 상한 설정',
              detail: '진행 중 목록은 시작 이벤트로 관리하고, JVM 부담을 줄이기 위해 상세에만 상한을 뒀습니다. 3초 이상 진행 중인 요청을 3초마다 기본값 30건까지 수집합니다. 이전 전송이 끝나지 않으면 그 주기는 건너뜁니다. OTLP 배치는 gRPC 수신 제한에 맞춰 압축 전 4 MiB 이하로 나눴습니다.',
            },
            {
              title: '실행 중인 JDBC 호출을 원래 요청에 연결',
              detail: '스레드 풀의 스레드는 재사용되고 JDBC가 다른 스레드에서 실행될 수도 있습니다. 부모 Span으로 원래 요청을 찾고 스택은 JDBC가 실행된 스레드에서 수집했습니다. CPU 시간 차이는 같은 요청이 연속해서 스레드를 점유한 샘플에서만 계산합니다. SQL은 마스킹 설정이 켜진 경우에만 마스킹된 값으로 싣습니다.',
            },
          ],
        },
        {
          title: 'APM 서버 설계',
          decisions: [
            {
              title: '진행 중 상태와 완료 이력의 처리 경로 분리',
              detail: '기존 OTLP 경로 안에서 시작, 진행, 완료 이벤트를 나눴습니다. 시작 이벤트로 진행 중 목록에 등록하고, 진행 중 요청의 스냅샷은 메모리의 최신 상세를 갱신해 조회 서버에 전달합니다. 완료 Span이 오면 목록에서 빼고 완료 집계와 PostgreSQL 이력에 반영합니다.',
            },
            {
              title: 'Queue 수신을 2ms 폴링에서 연결별 대기로 변경',
              detail: 'Receiver는 메시지마다 ACK를 받은 뒤 다음 메시지를 보냅니다. Queue는 받을 데이터가 없으면 수신 작업을 반환하고 약 2ms 뒤 다시 실행했는데, 부하 테스트에서 그 공백 동안 Receiver에 적체가 쌓이고 5초가 지난 메시지가 폐기되는 것을 확인했습니다. 연결마다 다음 데이터를 기다리도록 바꾸고, 수신 스레드 수에 상한을 뒀습니다.',
            },
            {
              title: '요청 키와 샘플 순번으로 역순 도착 처리',
              detail: '한 Trace에 요청이 여럿 들어갈 수 있어 Trace ID와 진입 Span ID를 함께 키로 썼습니다. 진행 중 요청의 스냅샷이 뒤늦게 오면 진행 중 목록에 있는 요청의 더 큰 순번만 받습니다. 이렇게 하면 이전 스냅샷이 최신 상태를 덮거나 끝난 요청을 다시 목록에 올리지 않습니다.',
            },
          ],
        },
      ],
      evidenceLabel: '사내 테스트 결과',
      evidence: [
        '납품 전이며 사내 테스트 서버에서 동작 중입니다. 실제 Tomcat WAS 10대에 총 1,000 TPS를 15분 동안 걸었습니다. 기존 Queue 수신 방식은 약 31초 만에 Receiver 폐기 49,428건이 쌓여 중단됐습니다. 바꾼 뒤에는 HTTP 요청 90만 건이 모두 정상 응답했고 Receiver와 Queue에서 폐기된 데이터는 0건이었습니다. Receiver가 받은 Span 1,798,146개는 DB에 저장된 ID와 일치했습니다. Agent에서 Receiver까지의 수신 확인은 남은 과제입니다.',
        'Agent와 JDBC를 연결한 통합 테스트에서는 같은 Trace의 요청 2건을 각각 갱신하고 종료해 봤고, 상세 수집을 1건으로 제한해도 진행 중 목록에는 2건이 그대로 남았습니다. 별도 샘플러 테스트에서는 스냅샷 300개가 4 MiB 이하 묶음으로 나뉘어 테스트 exporter에 모두 도착했습니다.',
      ],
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
        '내부 작업이 HTTP 요청 건수에 섞이던 집계를 고치고, 같은 5초 구간에서 유입 TPS와 처리 TPS, 오류율을 함께 볼 수 있게 했습니다.',
      problem: [
        '부모 Span이 없다는 이유로 서비스 진입으로 처리하면 내부 작업과 메시지도 HTTP 요청으로 잡혔습니다. 반대로 부모가 있는 이벤트 중에도 다른 서비스에서 추적 정보를 넘겨받은 정상 HTTP 요청이 있었습니다.',
      ],
      role:
        'Java Agent 확장과 수신 서버의 요청 판정, 진행 상태 처리를 고치고 유입 TPS와 오류율의 집계와 조회를 구현했습니다.',
      decisions: [
        {
          title: '서비스 요청 집계와 완료 추적 자료 전달을 분리',
          detail: 'Agent와 수신 서버에서 서버 진입 Span인지 판정했습니다. 추적 헤더가 있는 정상 요청도 집계합니다. 내부 작업과 메시지 처리는 HTTP 요청 수에서 빼고, 완료 Span은 기존 추적 경로로 전달합니다.',
        },
        {
          title: '같은 Trace 안에서도 진입 Span별로 진행 상태를 추적',
          detail: 'Trace ID와 진입 Span ID를 함께 써서 같은 Trace 안의 여러 요청을 구분했습니다. 완료 이벤트가 먼저 도착하면 완료 건수에는 반영하고, 진행 중 건수에서는 진행 중 목록에 등록된 요청만 뺐습니다.',
        },
        {
          title: '유입·처리 TPS와 오류율을 같은 5초 구간에 집계',
          detail: '유입 TPS와 처리 TPS는 5초 구간마다 시작 건수와 완료 건수를 각각 5로 나눈 값입니다. 오류율은 완료가 있는 구간에서만 완료 대비 오류 비율로 발행하고, HTTP 4xx 건수는 별도 지표로 둡니다.',
        },
      ],
      evidenceLabel: '검증 범위',
      evidence: [
        '납품 전 로컬 회귀 테스트에서 추적 헤더가 있는 요청과, 시작과 완료 이벤트가 거꾸로 오는 경우를 재현했고, 같은 입력으로 요청과 응답 집계, 완료 Span 전달 건수를 맞춰 봤습니다.',
        '격리 환경에서 5초 지표의 HTTP 조회 결과, WebSocket 이벤트, PostgreSQL 저장값을 비교했습니다.',
      ],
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
        'PortOne으로 EasyPay와 PayPal을 연동한 작업입니다. 승인 웹훅과 취소 작업을 DB에 남겨 두어, 처리가 중간에 끊겨도 PG 상태와 다시 대조해 마무리할 수 있게 했습니다.',
      problem: [
        'PG 승인과 ODS의 주문 저장은 한 트랜잭션으로 묶을 수 없어서, 승인은 됐는데 주문 저장만 실패하는 경우가 생길 수 있었습니다. 취소 응답이 오지 않을 때도 ODS에 남은 상태만으로는 PG에서 취소됐는지 알 수 없었습니다.',
      ],
      role:
        'EasyPay와 PayPal 연동, 결제 금액 대조와 웹훅 처리, 주문과 포인트 반영, 저장 실패 시 보상 취소를 맡았습니다.',
      decisionGroups: [
        {
          title: '결제 승인 처리',
          decisions: [
            {
              title: 'PG 승인 검증과 ODS 내부 반영을 분리',
              detail: 'PG 거래와 금액을 대조한 다음 ODS 저장만 TransactionTemplate으로 커밋합니다. PG 승인은 DB 롤백으로 되돌릴 수 없어서, 저장이 실패하면 보상 취소를 요청하도록 했습니다. PayPal 웹훅은 서명 검증을 통과해야 처리됩니다.',
            },
          ],
        },
        {
          title: '장애 뒤 재처리',
          decisions: [
            {
              title: 'EasyPay 승인 웹훅 재처리',
              detail: '주문 저장이 롤백돼도 처리 기록은 남도록 웹훅을 따로 저장했습니다. 끝나지 않은 건은 PG에 승인 상태를 다시 조회해 처리합니다. 이때 결제 행을 잠그고 최신 상태를 확인한 뒤, 주문과 포인트 반영, 이벤트 완료를 한 트랜잭션으로 커밋합니다.',
            },
            {
              title: 'EasyPay 사용자·관리자 취소 복구',
              detail: 'PG 호출 전에 취소 작업과 요청값을 저장했습니다. 응답이 없으면 바로 다시 보내지 않고 거래 상태를 조회합니다. 전체 취소가 확인되면 결제와 주문 상태만 확정하고, 아직 승인 상태이면서 재시도 조건을 충족한 건만 저장된 요청으로 다시 보냅니다.',
            },
            {
              title: 'PayPal 관리자·보상 취소의 멱등 재처리',
              detail: '첫 PG 호출 전에 취소 작업과 멱등 키, 요청 본문을 저장했습니다. PortOne REST API V2가 멱등 키를 보장하는 3시간 안에는 같은 키와 본문으로 다시 보냅니다. 그 뒤에는 취소 내역을 조회해 이미 취소됐는지 확인합니다. 관리자 취소가 확인되면 결제와 취소 정보, 주문 상품 상태, 작업 완료를 함께 커밋합니다.',
            },
          ],
        },
      ],
      evidenceLabel: '운영 반영과 테스트',
      evidence: [
        '저장 실패 시 보상 취소와 지수 백오프 재시도, 웹훅 서명 검증, 취소 시 비관적 락은 운영 코드에 들어가 있습니다. 승인 웹훅 재처리와 취소 복구는 PG HTTP 스텁을 붙인 통합 테스트로 승인 처리 중단과 취소 응답 유실을 재현해 검증했습니다.',
        '같은 승인 웹훅을 다시 받아도 주문과 포인트는 한 번만 반영됐습니다. PG에서 이미 취소된 거래는 추가로 취소 요청을 보내지 않고 확정되는 것을 확인했습니다.',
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
        '추가 교정 공정 3종의 접수와 보증 규칙을 공정별 V2 모델로 옮기고, 기존 데이터도 새 모델로 이관했습니다.',
      problem: [
        '세 공정은 접수 조건과 보증 횟수, 다음 상태로 넘어가는 조건이 달랐습니다. 기본 공정 한 곳에서 이 차이를 모두 분기로 처리하고 있었습니다. 기존 운영 데이터와 V1 API를 유지하면서 분기를 걷어내야 했습니다.',
      ],
      role:
        '공정별 상태 전이를 정리하고 V2 엔티티와 사용자, 관리자 API를 구현했습니다. 기존 데이터를 옮기는 DB 마이그레이션도 맡았습니다.',
      decisions: [
        {
          title: '공정별 모델이 접수와 보증 규칙을 관리',
          detail: '공정별 모델에 접수 조건과 보증 횟수를 뒀습니다. 치료계획서와 생산계획 API도 각 공정이 허용하는 상태 전이에 맞춰 나눴습니다.',
        },
        {
          title: '새 공정 모델에 맞춰 기존 데이터 이관',
          detail: '공정별 V2 모델을 만든 뒤 기존 공정 기록을 해당 모델로 옮겼습니다. 운영 데이터는 14단계 이관 스크립트로 옮겼고, 이관 SQL은 다시 실행해도 결과가 같도록 작성했습니다. 이관을 마친 뒤 사용하지 않는 V1 API와 저장 구조를 걷어냈습니다.',
        },
        {
          title: '도메인별로 패키지를 나누고 단일 배포 유지',
          detail: '파일, 병원, 계약처럼 레이어별로 흩어져 있던 코드를 관련 도메인 패키지로 옮겼습니다. 모듈 사이의 의존은 코드 규칙과 리뷰로 점검했습니다.',
        },
      ],
      evidenceLabel: '결과',
      evidence: [
        '보증 횟수 정책처럼 공정마다 다른 규칙 변경은 해당 공정 모델 안에서 처리됐습니다. 이관 뒤에는 쓰지 않는 V1 테이블 11개, 엔티티 18개와 관련 API를 지웠습니다.',
        '이관 후 스키마가 검증 환경과 일치하는지 확인했고, 공정별 주요 상태 전이는 API 통합 테스트로 확인했습니다.',
      ],
      keywords: ['Spring Boot', 'JPA', 'Flyway', 'Domain Modeling', 'Modular Monolith'],
    },
    {
      id: 'domain-migration',
      navLabel: '도메인 이전',
      context: '위데이터랩 · ODS',
      period: '2026.06 - 2026.08',
      title: '도메인 이전 스킬로 12개 도메인 Modular Monolith 전환',
      summary:
        '도메인을 옮길 때마다 반복되는 분석과 판단을 Claude Code 스킬로 만들었습니다. 이 스킬로 12개 도메인을 레이어드 구조에서 Modular Monolith로 옮겼습니다.',
      problem: [
        'api와 domain 패키지에 흩어진 코드를 도메인별 패키지로 옮기는 일이었습니다. 도메인마다 엔티티 관계와 외부 의존, 테스트 범위가 달라 옮길 때마다 같은 분석을 처음부터 되풀이해야 했습니다.',
        '같은 구조 문제를 도메인마다 다르게 판단하면, 옮긴 도메인끼리 폴더 구조와 의존 방향이 어긋날 수 있었습니다.',
      ],
      role:
        '도메인 이전 스킬과 분석 워크플로, 이전 규칙을 만들었습니다. 이 스킬로 12개 도메인을 직접 옮겼습니다.',
      decisions: [
        {
          title: '분석은 서브 에이전트가 읽기 전용으로 병렬 수행',
          detail: '엔티티, 들어오는 의존, 나가는 의존, API, 테스트, 경계, 부수 효과의 7개 관점을 읽기 전용 에이전트가 하나씩 맡아 분석하게 했습니다. 결과를 합쳐 어떤 파일을 어디로 옮길지 이동 계획을 제안합니다.',
        },
        {
          title: '규칙으로 정해지는 결정은 자동, 애매한 결정만 사람에게',
          detail: '폴더 구조처럼 규칙으로 정해지는 결정은 근거 규칙을 밝히고 그대로 적용합니다. 규칙이 없는 구조 결정만 사람에게 묻습니다. 파일 이동과 이슈 등록, PR은 사람이 승인해야 진행됩니다.',
        },
        {
          title: '경로만 옮기고, 스크립트와 빌드로 확인한 뒤 완료 판정',
          detail: '이동 단계에서는 경로와 import만 바꾸고 API URL, 로직, DB는 건드리지 않았습니다. 구 경로와 구 패키지 참조가 0개인지 스크립트로 확인하고, 옮긴 코드가 다른 도메인의 클래스를 끌고 오지 않았는지 import도 전수 확인합니다. 컴파일만 통과한 상태는 MOVED로 두고, REST Docs 문서까지 포함한 전체 빌드와 테스트가 통과해야 VERIFIED로 완료 처리했습니다.',
        },
        {
          title: '도메인마다 회고를 규칙에 추가',
          detail: '규칙은 스킬 문서에 복사하지 않고, 매번 원문을 다시 읽어 판단하게 했습니다. 공유 보안 설정의 인증 예외 경로를 지웠다가 다른 도메인 테스트 컨트롤러 7개가 인증을 요구하게 된 일이 있었고, 그 뒤 공유 설정도 소유 확인 대상이라는 규칙을 더해 다음 도메인부터 같은 실수를 막았습니다.',
        },
      ],
      evidenceLabel: '결과',
      evidence: [
        'address, location, file, hospital, faq, holiday, inquiry, notice, popup, coupon, menu, contract까지 12개 도메인을 같은 규칙과 구조로 옮겼습니다.',
        '스킬을 다듬으며 옮긴 첫 도메인은 4일이 걸렸고, 이후에는 빠르면 하루에 하나씩 옮겼습니다.',
        '옮기면서 테스트도 보강했습니다. file 도메인은 라인 커버리지가 43%에서 89.5%로 올랐고, contract 도메인은 정책 테스트를 10개에서 45개로 늘리면서 관리자 목록 페이징 오류와 제목 길이 검증 누락을 찾아 고쳤습니다.',
      ],
      keywords: ['Claude Code', 'Sub-agent', 'Modular Monolith', 'Spring Boot', 'JPA'],
    },
    {
      id: 'external-integrations',
      navLabel: '풀필먼트',
      context: '위데이터랩 · ODS',
      period: ODS_FULFILLMENT_PERIOD,
      title: '생산·배송 수작업 자동화와 풀필먼트 분리',
      summary:
        '생산 상태는 생산 관리 시스템(MES)에서 받고, 송장 발급과 배송 추적은 택배 송장 서비스(GoodsFlow)로 처리하도록 바꿨습니다. 공정 서비스와 배송 서비스에 흩어져 있던 출고부터 배송까지의 상태와 조회는 풀필먼트 모듈로 옮겼습니다.',
      problem: [
        '고객사 관리자가 생산 상태를 직접 입력하고, 송장을 발급한 뒤 배송을 따로 조회하던 구조였습니다. 코드를 풀필먼트로 옮길 때도 기존 API와 DB 스키마는 유지해야 했습니다.',
        '여러 배송 계획이 한 배송 건을 공유할 수 있었고, 장치 하나가 도착해도 다른 장치의 배송이나 보증 기간이 남아 있으면 환자 공정은 계속돼야 했습니다. 출고나 포장 요청이 동시에 들어와도 후속 계획과 이력은 한 건씩만 생겨야 합니다.',
      ],
      role:
        'MES 생산 콜백과 GoodsFlow 송장 발급, 배송 추적을 구현했습니다. 그 뒤 출고, 포장, 배송의 모듈 경계를 정하고 코드를 옮겼습니다.',
      decisionGroups: [
        {
          title: '외부 생산·배송 연동',
          decisions: [
            {
              title: 'MES 생산 진행과 GoodsFlow 배송 상태를 ODS와 연동',
              detail: 'MES 콜백과 GoodsFlow의 배송 웹훅, 조회 응답을 ODS 상태로 바꿔 저장했습니다. 나중에 발송 당시 정보를 확인할 수 있도록 수취 주소와 배송 이력도 남겼습니다.',
            },
          ],
        },
        {
          title: '풀필먼트 모듈 설계',
          decisions: [
            {
              title: '한 트랜잭션인 포장 완료와 배송 계획을 첫 이전 단위로',
              detail: '옮기기 전에 기존 API와 JPA 연관 관계, 테스트를 먼저 살폈습니다. 포장 완료와 배송 계획 생성은 한 트랜잭션이라 함께 옮겼고, 이후 출고와 송장, 배송으로 범위를 넓히면서 단계마다 API 응답과 DB 상태를 회귀 테스트로 대조했습니다.',
            },
            {
              title: '배송 상태와 환자 공정의 완료 판단을 분리',
              detail: '출고, 포장, 송장, 배송 데이터와 관리자 조회를 풀필먼트로 옮겼습니다. 풀필먼트는 생산계획 ID로 배송 결과를 전달합니다. 남은 장치와 보증 기간을 확인해 환자 치료 공정을 끝낼지는 공정 쪽에서 판단합니다.',
            },
            {
              title: '생산 전달을 취소해도 다른 배송 계획을 보존',
              detail: '여러 생산계획이 한 배송 건을 공유합니다. 송장 출력 전에 생산 전달을 취소하면 해당 계획의 출고, 포장, 배송 계획만 정리합니다. 배송 건은 마지막 계획이 취소될 때 삭제합니다.',
            },
            {
              title: '동시 출고·포장 요청에서도 후속 계획을 한 번만 생성',
              detail: '동시 요청 두 건이 모두 대기 상태를 읽을 수 있습니다. 갱신 조건에 대기 상태를 넣고, 상태 변경에 성공한 요청만 후속 계획과 이력을 같은 트랜잭션에 저장했습니다.',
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
              detail: '타임아웃을 걸어도 503이 바로 돌아오면 다음 조회는 계속 전송됐습니다. 5xx와 타임아웃이 이어지면 호출을 막는 서킷브레이커를 직접 구현해 ODS HTTP 클라이언트에 붙이고, 로컬 스텁으로 검증했습니다. 위 그래프가 그 비교 결과입니다. 400 응답이 이어질 때는 차단하지 않는 것도 확인했습니다.',
            },
            {
              title: '첫 복구 호출만 허용하고 늦게 도착한 이전 결과는 제외',
              detail: '회로 상태 전환은 라이브러리 없이 Java로 직접 짰습니다. 회로가 열릴 때마다 번호를 올리고, 허용한 호출에도 그 번호를 기록합니다. 이전 번호로 돌아온 응답은 건너뛰므로, 늦게 도착한 실패가 이미 복구된 회로를 다시 열지 못합니다. 모듈 테스트에서 차단이 끝나는 순간 요청 20건을 동시에 보내도 복구 확인 호출은 1건만 나갔습니다.',
            },
            {
              title: '차단 대기 시간이 지난 뒤 복구 확인',
              detail: '스텁을 정상 응답으로 바꾸고 두 구성을 비교하면, 타임아웃만 둔 구성은 다음 조회가 바로 성공합니다. 서킷브레이커를 둔 구성은 실험에서 정한 5초가 지날 때까지 요청을 막다가, 첫 확인 호출이 성공한 뒤 전송을 재개했습니다.',
            },
          ],
        },
      ],
      evidenceLabel: '운영 처리와 동시 요청 테스트',
      evidence: [
        '자동화 뒤에는 관리자가 손으로 입력하거나 조회하는 단계가 남지 않았습니다. 운영에서는 매달 200건 이상 배송이 이 흐름으로 완료됩니다.',
        'MariaDB에서 출고와 포장 요청이 동시에 들어오는 상황을 재현해, 포장 대기와 배송 계획, 공정 이력이 각각 한 건씩만 생기는 것을 확인했습니다.',
      ],
      keywords: ['GoodsFlow', 'MES', 'MariaDB', 'JPA', 'Webhook', 'Modular Monolith'],
    },
    {
      id: 'query-performance',
      navLabel: '조회 성능 개선',
      context: '지오아이티 · 해양 대기질 측정 시스템',
      period: '2024.04',
      title: '해양 대기질 월 조회 약 7분 40초 → 3.4초',
      summary:
        '측정소와 지역을 조인하는 월 조회가 약 7분 40초 걸렸습니다. 날짜 비교 방식과 복합 인덱스 순서를 바꾼 뒤 운영 DB에서 3.4초로 줄었습니다.',
      problem: [
        '해양 대기질 측정값은 5분마다 들어와 월평균 12만 건을 넘었습니다. 측정 테이블은 수백만 행이었고, 월 조회는 측정소와 지역 테이블을 조인했습니다.',
        '기존 쿼리는 같은 달의 측정값을 찾으려고 WHERE 절에서 측정 시각을 TO_CHAR로 연월 문자열로 바꿔 비교했습니다.',
      ],
      role:
        '운영 DB의 실행계획을 읽고 조회 조건과 기존 복합 인덱스의 순서를 바꿨습니다.',
      decisions: [
        {
          title: '실행계획에서 측정 테이블의 Full Table Scan 발견',
          detail: '실행계획에서 날짜 컬럼을 포함한 복합 인덱스가 쓰이지 않았습니다. WHERE 절을 살펴보니 날짜 컬럼을 TO_CHAR로 감싸 비교하고 있었습니다.',
        },
        {
          title: '연월 문자열 비교를 날짜 범위 조건으로 변경',
          detail: '날짜 컬럼을 월 시작 이상, 다음 달 시작 미만으로 직접 비교했습니다. 같은 달을 조회하면서 날짜 인덱스를 쓸 수 있게 됐습니다.',
        },
        {
          title: '기존 복합 인덱스의 날짜 컬럼을 선두로 재배치',
          detail: '월 조회에서 날짜 범위로 먼저 좁힐 수 있도록 기존 복합 인덱스의 맨 앞에 날짜 컬럼을 두었습니다.',
        },
      ],
      evidenceLabel: '운영 개선 결과',
      evidence: ['운영 DB의 월 조회 쿼리 실행 시간은 459,532ms(약 7분 40초)에서 3.4초로 줄었습니다.'],
      executionPlan: {
        title: '실행계획 재현 · MariaDB 11.6 (운영 DB도 MariaDB)',
        dataset:
          '측정소 14곳의 5분 간격 데이터를 3년치 만들어 총 4,419,072행을 넣었고, 이 중 조회 대상 한 달은 120,960행입니다. 쿼리는 측정 데이터, 측정소, 지역을 조인해 4개 지역을 함께 조회합니다.',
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
          'ANALYZE FORMAT=JSON에서 access_type과 r_rows를 비교했습니다. 날짜 선두 인덱스가 있어도 TO_CHAR 조건은 ALL로 접근해 평균 4,419,072행을 읽었습니다. 날짜 범위 조건을 쓰자 range로 바뀌고 평균 120,960행을 읽었습니다. 측정소 선두 인덱스는 ref로 접근해 같은 월 조회에서 측정소별로 더 넓은 범위를 읽었습니다.',
        limitation:
          '표는 테스트 데이터로 한 달을 조회한 실행계획입니다. 7분 40초와 3.4초는 운영 DB에서 측정한 시간입니다. 특정 지역이나 측정소만 조회하면 적합한 인덱스 순서가 달라질 수 있습니다.',
      },
      keywords: ['MariaDB', 'SQL 실행 계획', '복합 인덱스'],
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
      title: '콘텐츠와 알림의 언어 선택 규칙 통일',
      description:
        '콘텐츠별 번역 모델과 언어 선택 규칙을 구현하고, 같은 기준을 이메일과 SMS 알림에도 적용했습니다.',
      keywords: ['i18n', 'Locale Resolver', 'JPA', 'Validation'],
    },
    {
      context: '위데이터랩 · ODS',
      title: '공정 조회에 필요한 컬럼만 읽도록 수정',
      description:
        '공정 엔티티 전체를 읽던 조회를 프로젝션으로 바꿨습니다. 추가 정보가 필요한 경우는 별도 lookup resolver에서 조회했습니다.',
      keywords: ['JPA', 'Projection', 'QueryDSL'],
    },
    {
      context: '위데이터랩 · ODS',
      title: '대용량 엑셀 다운로드 개선',
      description:
        '공정 현황 엑셀은 SXSSFWorkbook으로 행을 스트리밍 작성하고 최대 행 수를 검사하도록 했고, 헤더는 요청 언어에 맞춰 표시합니다.',
      keywords: ['Apache POI', 'SXSSFWorkbook', 'QueryDSL'],
    },
    {
      context: '지오아이티',
      title: '고정 IP 허용 조건이 있는 외부 API 연동',
      description:
        '고정 IP만 허용하는 외부 API를 연동할 수 있도록 Spring Boot와 Netty로 프록시 통신 구조를 구축했습니다.',
      keywords: ['Spring Boot', 'Netty', 'Proxy'],
    },
  ],
} as const;
