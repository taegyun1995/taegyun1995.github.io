export const EZIS_APM_CASE_ID = 'ezis-apm-active-requests';
export const EZIS_APM_PERIOD = '2026.01 ~ 진행 중';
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
      id: 'payment-consistency',
      navLabel: '결제 정합성',
      context: '위데이터랩 · ODS',
      period: '2026.03 - 2026.05',
      title: 'PG 승인 후 저장 실패와 취소 응답 유실 대응',
      summary:
        '운영 서비스에서 PortOne 결제 연동을 담당했습니다. 이후 승인 웹훅과 취소 작업을 먼저 저장해, 처리 중단이나 PG 취소 응답 유실 뒤에도 재처리할 수 있도록 구현하고 운영에 반영했습니다.',
      problem:
        'PG 승인이 끝난 뒤 ODS 저장이 실패할 수 있었습니다. 또 PG가 취소를 처리했더라도 응답이 유실되면 ODS에 남은 상태만으로는 취소 여부를 알기 어려웠습니다.',
      role:
        'PortOne EasyPay·PayPal 연동, 결제 검증, 내부 상태 반영과 실패 처리까지 담당했습니다.',
      decisionGroups: [
        {
          title: '결제 승인 처리',
          decisions: [
            {
              title: 'PG 승인 검증과 ODS 내부 반영을 분리',
              detail: 'PG 결제 정보를 검증한 뒤 TransactionTemplate로 내부 상태를 반영하고, 승인 후 저장이 실패하면 보상 취소를 요청했습니다. PayPal 웹훅은 서명 검증 후 처리했습니다.',
            },
          ],
        },
        {
          title: '승인·취소 복구 설계',
          decisions: [
            {
              title: 'EasyPay 승인 웹훅 재처리',
              detail: '웹훅을 먼저 저장해 처리 중단 후 PG 조회부터 재개할 수 있게 했습니다. 결제 행을 잠근 뒤 최신 상태를 확인하고, 주문·포인트 반영과 이벤트 완료를 함께 커밋했습니다.',
            },
            {
              title: 'EasyPay 사용자·관리자 취소 복구',
              detail: 'PG 호출 전에 취소 작업과 요청값을 저장했습니다. 응답 유실 후 PG의 전체 취소를 확인하면 추가 요청 없이 결제·주문 상태를 확정하고, 조건을 충족한 승인 건은 저장한 요청으로 재시도했습니다.',
            },
            {
              title: 'PayPal 관리자·보상 취소의 멱등 재처리',
              detail: '첫 PG 요청 전에 취소 작업·멱등 키·본문을 저장했습니다. PortOne REST API V2의 멱등 키는 3시간 보장되므로, 그 안에는 같은 키와 본문으로 재요청하고 만료 후에는 PG 취소 내역을 대조했습니다. 관리자 취소가 확인되면 결제·취소 정보·주문 상품 상태와 작업 완료를 함께 커밋했습니다. PG HTTP 스텁 통합 테스트로 이미 취소된 건을 추가 POST 없이 확정하는 경로를 확인했습니다.',
            },
          ],
        },
      ],
      keywords: ['Spring Boot', 'PortOne', 'TransactionTemplate', 'JPA Lock', 'Webhook'],
    },
    {
      id: 'external-integrations',
      navLabel: '풀필먼트',
      context: '위데이터랩 · ODS',
      period: ODS_FULFILLMENT_PERIOD,
      title: '출고·포장·배송 책임을 풀필먼트로 분리',
      summary:
        'MES 생산 완료부터 GoodsFlow 배송 완료까지 ODS에서 확인할 수 있게 연동했습니다. 이후 출고·포장·송장·배송의 상태와 조회를 한 모듈로 옮겼습니다.',
      problem:
        '출고·포장·송장·배송 처리가 공정 서비스와 배송 서비스에 흩어져 있었습니다. 기존 API·DB 스키마와 여러 배송 계획이 같은 배송 건을 참조하는 구조를 유지해야 했습니다. 한 배송이 끝나도 다른 장치의 배송이나 보증 기간이 남으면 환자 공정을 유지해야 했고, 동시 출고·포장 요청의 후속 계획과 이력은 한 건씩만 생성돼야 했습니다.',
      role:
        'GoodsFlow 송장·배송 연동과 MES 생산 콜백을 구현하고, 출고·포장·배송의 모듈 경계를 설계해 이전했습니다.',
      decisionGroups: [
        {
          title: '외부 생산·배송 연동',
          decisions: [
            {
              title: '외부 생산·배송 상태를 ODS에 반영',
              detail: 'MES 생산 콜백과 GoodsFlow 배송 웹훅·추적 결과를 ODS 상태에 매핑했습니다. 발송 당시 수취 주소와 배송 이력을 저장해 담당자가 과거 배송 상태를 확인할 수 있게 했습니다.',
            },
          ],
        },
        {
          title: '풀필먼트 모듈 설계',
          decisions: [
            {
              title: '포장 완료와 배송 계획 생성을 첫 이전 단위로 선정',
              detail: '저장소의 도메인 이전 스킬(migrate-domain)을 사용해 기존 API와 JPA 관계, 테스트를 먼저 확인했습니다. 포장 완료 직후 배송 계획을 만드는 흐름을 첫 단위로 옮긴 뒤 출고·송장·배송으로 범위를 넓혔습니다. 각 단계에서 이전 전후의 API 동작과 DB 상태를 회귀 테스트로 대조했습니다.',
            },
            {
              title: '배송 상태와 환자 공정의 완료 판단을 분리',
              detail: '출고·포장·송장·배송 데이터와 관리자 조회를 풀필먼트로 옮겼습니다. 생산계획 ID로 연결하고 배송 완료 결과를 공정에 전달했습니다. 환자 공정은 필요한 장치가 배송됐는지와 보증 기간을 확인해 완료 여부를 판단합니다.',
            },
            {
              title: '생산 전달을 취소해도 다른 배송 계획을 보존',
              detail: '송장 출력 전 생산 전달을 취소할 때 해당 생산계획의 출고·포장·배송 계획을 정리했습니다. 다른 계획이 같은 배송 건을 참조하면 배송 건을 유지하고, 마지막 계획이 취소됐을 때 함께 삭제했습니다.',
            },
            {
              title: '동시 출고·포장 요청에서도 후속 계획을 한 번만 생성',
              detail: '대기 상태인 행만 조건부로 갱신하고, 전이에 성공한 요청의 후속 계획과 공정 이력을 한 트랜잭션에서 저장했습니다. MariaDB에서 동시 요청을 재현해 포장 대기나 배송 계획과 이력이 한 건씩 생성되는지 확인했습니다.',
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
              detail: '타임아웃은 느린 응답의 대기 시간을 제한합니다. 503이 즉시 돌아오는 동안에는 후속 조회가 계속 외부로 나갔습니다. 5xx와 타임아웃을 집계하는 서킷브레이커를 ODS HTTP 클라이언트에 추가해 운영에 적용했고, 로컬 스텁에 연결해 타임아웃만 둔 구성과 비교했습니다. 400 응답이 이어지는 경우에는 회로가 열리지 않는 것도 확인했습니다.',
            },
            {
              title: '첫 복구 호출만 허용하고 늦게 도착한 이전 결과는 제외',
              detail: 'Java로 상태 전환을 구현하고, 차단 종료 시 요청 20건이 동시에 와도 한 건만 복구 확인에 진입하는 것을 모듈 테스트로 검증했습니다. 회로가 열릴 때마다 상태 번호를 올리고 호출을 허용할 때 그 번호를 기록했습니다. 이렇게 이전 번호의 결과를 건너뛰어, 뒤늦게 도착한 실패가 복구된 회로를 다시 열지 않게 했습니다.',
            },
            {
              title: '외부 요청을 줄이는 대신 복구 확인까지 차단 유지',
              detail: '스텁을 정상 응답으로 바꾸자 타임아웃만 둔 구성은 다음 조회에서 성공했습니다. 회로를 둔 구성은 실험에서 정한 5초가 지날 때까지 요청을 거절했고, 첫 복구 호출이 성공한 뒤 정상 처리로 돌아왔습니다.',
            },
          ],
        },
      ],
      keywords: ['GoodsFlow', 'MES', 'MariaDB', 'JPA', 'Webhook', 'Modular Monolith'],
    },
    {
      id: 'process-modernization',
      navLabel: '교정 공정 전환',
      context: '위데이터랩 · ODS',
      period: '2025.12 - 2026.10',
      title: '교정 공정 3종의 접수·보증 규칙을 V2로 분리',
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
          title: '새 공정 모델에 맞춰 기존 데이터 이관',
          detail: '공정별 V2 모델을 구현하고 기존 데이터를 해당 모델로 옮겼습니다. 데이터 이전을 마친 뒤 사용하지 않는 V1 API와 저장 구조를 정리했습니다.',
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
      navLabel: 'APM 재설계',
      context: '위데이터랩 · EZIS APM',
      period: EZIS_APM_PERIOD,
      title: 'EZIS APM OpenTelemetry 기반 재설계와 진행 중 요청 진단',
      summary:
        '기존 APM을 OpenTelemetry 기반으로 재설계하면서, 운영자가 요청이 끝나기 전에 실행 중 SQL과 스레드 상태를 확인할 수 있도록 Agent부터 서버 조회까지 연결했습니다.',
      problemLabel: '설계 과제',
      problem:
        '기존 APM의 완료 추적 이력과 집계를 유지하면서, 운영 화면에는 진행 중인 요청의 최신 상태도 제공해야 했습니다. OpenTelemetry 수집 경로에서 시작·진행·완료 이벤트를 구분하고 수신·저장·조회 단계의 책임을 정해야 했습니다.',
      role:
        '2~3명으로 구성된 팀에서 Agent부터 Receiver·Queue·WAS·PostgreSQL까지 이어지는 전체 데이터 흐름의 재설계를 주도했습니다. 진행 중 요청 진단의 Java Agent 확장·샘플러, Receiver의 상태 처리, WAS의 활성 요청 목록·상세 조회를 직접 구현했습니다.',
      decisionGroups: [
        {
          title: 'Agent 설계',
          decisions: [
            {
              title: '기본 계측은 OTel에 맡기고 EZIS 진단은 확장으로 구현',
              detail: '직접 관리할 계측 코드를 줄이기 위해 HTTP·JDBC는 OTel 자동 계측을 사용했습니다. EZIS 확장에서 진행 중 요청을 추적하고, JDBC Span의 이전·신규 SQL 속성을 모두 지원했습니다.',
            },
            {
              title: '수집 건수와 전송 크기에 상한 설정',
              detail: '3초 이상 진행 중인 요청의 상세를 3초마다 기본 30건까지 수집했습니다. 이전 전송이 끝나지 않으면 이번 수집을 건너뛰고, OTLP 배치는 압축 전 4 MiB 이하로 나눴습니다.',
            },
            {
              title: '실행 중인 JDBC 호출을 원래 요청에 연결',
              detail: '부모 Span 문맥으로 JDBC 호출을 요청과 연결하고 실제 실행 스레드의 스택을 조회했습니다. 같은 요청이 스레드를 점유한 연속 샘플에서만 CPU 시간 차를 계산하고, 마스킹 설정이 켜진 경우에만 SQL 텍스트를 포함했습니다.',
            },
          ],
        },
        {
          title: 'APM 서버 설계',
          decisions: [
            {
              title: '진행 중 상태와 완료 이력의 처리 경로 분리',
              detail: '기존 OTLP 경로에서 시작·진행·완료 이벤트를 구분했습니다. 시작은 활성 목록에 등록하고, 진행 스냅샷으로 메모리의 최신 상세를 갱신해 WAS로 전달했습니다. 완료 Span을 받으면 해당 요청을 활성 목록에서 제거하고 완료 집계와 PostgreSQL 이력에 반영했습니다.',
            },
            {
              title: '요청 키와 샘플 순번으로 역순 도착 처리',
              detail: 'Trace ID와 진입 Span ID를 함께 사용해 같은 Trace 안의 여러 요청을 구분했습니다. 활성 목록에 남아 있는 요청의 더 큰 순번만 반영해, 오래된 샘플이 최신 상세를 덮거나 완료된 요청이 다시 활성화되는 것을 막았습니다.',
            },
          ],
        },
      ],
      evidenceLabel: '운영 배포와 검증',
      evidence:
        '고객사 운영 환경에 배포했습니다. 통합 테스트에서는 실제 Agent·JDBC의 OTLP로 같은 Trace 안의 요청 2건이 각각 갱신·종료되는 것을 검증했습니다. 상세 수집 상한 1건에서도 활성 목록은 2건이었고, 샘플러 회귀에서는 300개 스냅샷을 4 MiB 이하 배치로 나눠 테스트 exporter에 모두 넘겼습니다.',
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
        '해양 대기질 월 조회의 실행계획에서 측정 테이블이 조인마다 반복해서 전체 스캔되는 것을 확인했습니다. TO_CHAR로 연·월을 비교하던 조건을 날짜 범위로 바꾸고, 복합 인덱스의 날짜 컬럼을 선두로 옮겨 쿼리 실행 시간을 약 7분 40초에서 3.4초로 줄였습니다.',
      problem:
        '해양 대기질 데이터는 5분마다 쌓여 월평균 12만 건을 넘었고, 측정 테이블은 수백만 행이었습니다. 측정소·지역과 조인하는 월 조회 쿼리는 한 번 실행에 약 7분 40초가 걸렸습니다. 기존 쿼리는 같은 달의 측정값을 찾기 위해 WHERE 절에서 TO_CHAR로 측정 시각을 연·월 문자열로 바꿔 조회 대상 월과 비교했습니다.',
      role:
        '실행계획과 WHERE 절을 대조해 월 조회의 병목을 진단했습니다. 조회 조건을 수정하고 기존 복합 인덱스의 컬럼 순서를 조정했습니다.',
      decisions: [
        {
          title: '실행계획에서 조인마다 반복되는 Full Table Scan 확인',
          detail: '운영 DB의 실행계획에서 측정 테이블이 측정소·지역 조인의 안쪽에서 반복해서 전체 스캔되는 것을 확인했습니다. 날짜 컬럼을 포함한 기존 복합 인덱스가 쓰이지 않았고, 원인을 날짜 컬럼에 적용한 TO_CHAR 조건으로 좁혔습니다.',
        },
        {
          title: '연·월 문자열 비교를 날짜 범위 조건으로 변경',
          detail: '날짜 컬럼을 그대로 비교하는 범위 조건으로 바꿔 인덱스로 조회 월을 탐색할 수 있게 했습니다.',
        },
        {
          title: '기존 복합 인덱스의 날짜 컬럼을 선두로 재배치',
          detail: '월 조회에서 날짜 범위를 먼저 좁힐 수 있도록 기존 복합 인덱스의 맨 앞에 날짜 컬럼을 배치했습니다.',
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
