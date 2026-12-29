(()=>{
/* [패턴, 영어]: 값이 끼어드는 문장 */
const R=[
[/총 (\d+)개 · (\d+)\/(\d+)쪽/g,'$1 total · page $2 of $3'],
[/API 키 (\S+) \((활성|비활성), 동시 (\d+)개\) · 프로젝트 (.+?) · GPU ([\d.]+) \/ ([\d.]+)슬롯 사용/g,(m,k,a,n,p,u,q)=>`API key ${k} (${a==='활성'?'active':'inactive'}, ${n} concurrent) · Project ${p} · GPU ${u} / ${q} slots in use`],
[/프로젝트 (.+?) · GPU ([\d.]+) \/ ([\d.]+)슬롯 사용/g,'Project $1 · GPU $2 / $3 slots in use'],
[/프로젝트 (.+?)의 GPU 한도\((\d+)슬롯\)를 넘습니다/g,'This exceeds the GPU limit of project $1 ($2 slots)'],
[/동시 세션 한도\((\d+)개\)를 넘었습니다/g,'Concurrent session limit ($1) exceeded'],
[/이미지 한도: CPU (\d+), 메모리 (\d+)MiB, GPU (\d+)슬롯/g,'Image limit: CPU $1, memory $2 MiB, GPU $3 slots'],
[/GPU (\d+)슬롯 · CPU (\d+)코어 · 메모리 (\d+) MiB × 노드 (\d+)/g,'GPU $1 slots · CPU $2 cores · memory $3 MiB × $4 node(s)'],
[/생성 (.+?) · 총 요청 (\d+) · 오늘 비용/g,'Created $1 · $2 requests · Cost today'],
[/한도 도달 시 일시중지: (켬|끔)/g,(m,a)=>`Suspend at limit: ${a==='켬'?'on':'off'}`],
[/누적 실행 (\d+)회/g,'$1 runs in total'],
[/현재 (\d+)슬롯 \/ 전체 (\d+)슬롯/g,'Now $1 of $2 slots'],
[/GPU 할당 추이, 현재 (\d+)슬롯/g,'GPU allocation trend, now $1 slots'],
[/실행 ID (\S+) ·/g,'Run ID $1 ·'],[/· 종료 코드/g,'· Exit code'],
[/(\d+)분 (\d+)초/g,'$1m $2s'],[/ \/ (\d+)회$/g,' / $1 runs'],
[/(오전|오후) (\d+:\d+:\d+)/g,(m,a,t)=>`${t} ${a==='오전'?'AM':'PM'}`],
[/^(\d+)슬롯$/g,'$1 slots'],[/GPU ([\d.]+)장/g,(m,n)=>`${n} GPU${+n>1?'s':''}`],
[/GPU 1슬롯/g,'GPU 1 slot'],
[/GPU (\d+)슬롯/g,'GPU $1 slots'],
[/· 사용 중/g,'· In use'],
];
/* 문장과 낱말 */
const D=`개요|Summary
3계층 구조|Three layers
GPU 슬라이싱|GPU slicing
작업별 슬롯|Slots by workload
학습 루프|Learning loop
추진 단계|Roadmap
로봇의 두뇌 연산을 로봇, 건물 안 Pod, 데이터센터로 나누고, GPU 한 장을 10개 슬롯으로 쪼개 필요한 만큼 쓰는 구조입니다. 현재 설계 단계입니다.|A design that splits a robot brain across the robot, an in-building pod and a data center, and divides each GPU into 10 slots so each job gets what it needs. Currently at design stage.
안전 제어는 로봇 안에|Safety control stays on board
균형, 관절, 정지 같은 실시간 제어는 통신에 의존하지 않습니다. 네트워크가 끊겨도 로봇은 안전하게 멈출 수 있어야 합니다.|Balance, joints and stopping never depend on the network. If the link drops, the robot must still be able to stop safely.
무거운 연산은 나눠 쓰는 GPU에|Heavy compute on shared GPUs
학습, 시뮬레이션, 검증처럼 기다릴 수 있는 일은 10슬롯 GPU에서 처리해 장비를 쉬지 않게 씁니다.|Work that can wait, such as training, simulation and verification, runs on 10-slot GPUs so hardware is not left idle.
검증한 버전만 현장에|Only verified versions ship
새 모델은 시뮬레이션과 반복 시험을 거쳐 기준을 통과한 경우에만 배포하고, 언제든 이전 버전으로 되돌립니다.|A new model ships only after simulation and repeated trials meet the bar, and it can be rolled back at any time.
반응 속도 (설계 목표)|Response (design target)
연결이 끊기면|If the link drops
로봇 내부|Inside the robot
균형과 관절 제어, 손동작 정책, 충돌 회피|Balance and joint control, hand policy, collision avoidance
0.01초 이하 주기|Cycles of 0.01 s or less
혼자 동작하고 안전 정지 가능|Keeps running and can stop safely
로봇이 일하는 건물 안|In the building where the robot works
장면 이해 보조, 작업 순서 계획, 현장 데이터 저장|Scene understanding support, task planning, on-site data storage
1초 안팎|About 1 s
받아 둔 계획까지만 수행 후 대기|Finishes the plan it has, then waits
모델 학습, 대규모 시뮬레이션, 검증|Model training, large-scale simulation, verification
수 시간에서 수 일|Hours to days
현장 동작에는 영향 없음|No effect on field operation
참고: 업계의 이중 구조|Reference: the dual-system pattern
Figure의 Helix는 장면과 언어를 이해하는 느린 모델(초당 7~9회)과 동작을 만드는 빠른 모델(초당 200회)을 나누며, 두 모델 모두 로봇 안에서 실행한다고 밝혔습니다. 위의 2계층은 온보드 모델을 대체하지 않고 보조하는 역할입니다.|Figure describes Helix as a slow model for scenes and language (7 to 9 Hz) and a fast model for motion (200 Hz), both running on board. Layer 2 above assists the on-board models and does not replace them.
Arcanes의 10슬롯은 CUDA 기반으로 GPU 사용 시간을 나누는 소프트웨어 분할(타임슬라이싱)입니다. NVIDIA의 하드웨어 분할 기능인 MIG와는 방식이 다릅니다.|Arcanes 10-slot slicing is a software split that time-shares a GPU on CUDA. It works differently from NVIDIA MIG, which partitions the hardware.
Arcanes 10슬롯 (소프트웨어)|Arcanes 10-slot (software)
NVIDIA MIG (하드웨어)|NVIDIA MIG (hardware)
나누는 방식|How it splits
GPU 사용 시간을 번갈아 배정|Takes turns on GPU time
연산부와 메모리를 물리적으로 구획|Physically partitions cores and memory
분할 단위|Granularity
GPU당 10슬롯|10 slots per GPU
A100·H100 기준 GPU당 최대 7개|Up to 7 per GPU on A100 and H100
메모리 격리|Memory isolation
하드웨어 격리 없음. 사용량 관리 필요|No hardware isolation; usage must be managed
구획마다 전용 메모리|Dedicated memory per partition
처리 시간|Latency
함께 쓰는 작업에 따라 흔들릴 수 있음|Can vary with neighbouring jobs
비교적 일정|Comparatively steady
설계 원칙: 로봇의 실시간 제어는 공유 GPU에 올리지 않습니다.|Design rule: real-time robot control never runs on a shared GPU.
작업 종류|Workload
슬롯 (설계 예시)|Slots (design example)
실행 위치|Runs at
우선순위|Priority
장면 이해와 작업 계획 보조|Scene understanding and task planning
높음: 슬롯 예약|High: reserved
새 모델 검증 실행|Verification runs for new models
중앙 AIDC|Central AIDC
보통|Normal
시연 데이터 정제와 라벨 보조|Cleaning and labelling demonstrations
Pod 또는 중앙|Pod or central
낮음: 남는 시간 활용|Low: uses spare time
모방학습 미세조정|Imitation-learning fine-tuning
10 (GPU 1장)|10 (one GPU)
예약 실행|Scheduled
대규모 시뮬레이션과 강화학습|Large-scale simulation and RL
20~40 (GPU 2~4장)|20 to 40 (2 to 4 GPUs)
수집|Collect
사람의 시연과 로봇 실행 기록을 모읍니다.|Gather human demonstrations and robot logs.
정제|Curate
실패 구간을 표시하고 개인정보를 지웁니다.|Mark failures and remove personal data.
학습|Train
10슬롯 이상을 예약해 모델을 미세조정합니다.|Reserve 10 slots or more to fine-tune.
시뮬레이션|Simulate
실물에 올리기 전에 가상 환경에서 거릅니다.|Filter out bad versions before real hardware.
검증|Verify
같은 과제를 반복해 이전 버전과 비교합니다.|Repeat the same tasks and compare with the previous version.
기준을 통과한 버전만 배포하고 되돌릴 수 있게 둡니다.|Ship only passing versions, with rollback.
배포 전 확인 항목|Checks before release
확인 항목 (설계안)|Check (proposed)
보는 것|What we look at
성공률|Success rate
같은 과제를 반복했을 때 성공한 비율|Share of successful repeats of the same task
작업 시간|Cycle time
한 번 완료하는 데 걸린 시간|Time to finish one run
힘 초과|Force violations
정해 둔 힘 한계를 넘긴 횟수|Times the force limit was exceeded
실패 후 회복|Recovery
놓치거나 어긋난 뒤 스스로 다시 해낸 비율|Share of slips the robot fixes by itself
설계 (현재)|Design (now)
3계층 구조와 슬롯 배분 규칙을 정합니다.|Fix the three layers and the slot rules.
기준선 측정|Baseline
시뮬레이션과 정해 둔 작업 과제로 출발점을 잽니다.|Measure the starting point in simulation and on a fixed set of tasks.
현장 연동 PoC|Field PoC
Pod를 두고 제한된 작업부터 실물로 확인합니다.|Place a pod and verify narrow tasks on real hardware.
확장|Scale
검증된 작업과 현장 수를 늘립니다.|Add verified tasks and sites.
위험과 대응|Risks and responses
위험|Risk
대응|Response
시분할로 처리 시간이 흔들림|Time-slicing makes latency vary
실시간 제어는 온보드에 두고, 계획 추론은 슬롯을 예약|Keep real-time control on board and reserve slots for planning
한 작업이 GPU 메모리를 과다 사용|One job takes too much GPU memory
작업별 메모리 상한 관리 기능 개발, 중요한 작업은 전용 GPU|Build per-job memory caps; give critical jobs a dedicated GPU
시뮬레이션과 실물의 차이|Gap between simulation and reality
실물 검증을 통과해야 배포|Require a real-hardware check before release
영상에 사람이 찍힘|People appear in video
건물 안 저장, 비식별 처리, 보관 기간 제한|Store on site, de-identify and limit retention
Pod 구성|Inside a pod
슬롯 배분|Slot allocation
사용 방법|How to use
도입 절차|Setup steps
PoC 계획|PoC plan
데이터와 운영|Data and ops
자주 묻는 질문|FAQ
공유오피스와 건물 안에 두는 소형 AI 데이터센터 단위입니다. 입주사가 GPU를 사지 않고 슬롯 단위로 나눠 씁니다. 현재 PoC를 준비하는 단계입니다.|A small AI data center unit placed inside shared offices and buildings. Tenants share GPUs by the slot instead of buying them. Currently preparing a PoC.
가까이에 둡니다|Close to the team
같은 건물 안에서 처리해 데이터를 밖으로 보내지 않는 구성을 목표로 합니다.|Processing happens in the same building, with the aim of keeping data inside.
필요한 만큼 씁니다|Only what you need
입주사 1곳당 2슬롯에서 시작하고, 작업이 커지면 슬롯을 늘립니다.|Each tenant starts with 2 slots and adds more as work grows.
바로 시작합니다|Ready to start
로컬 LLM 실행 환경과 콘솔을 함께 제공해 팀이 직접 구축할 부담을 줄입니다.|A local LLM runtime and console come together, so teams do not build their own stack.
정하는 기준|How it is sized
GPU 서버|GPU server
모델 실행과 학습|Runs and trains models
입주사 수와 슬롯 합계|Tenant count and total slots
건물 내부 접속과 외부 회선 분리|Separates in-building access from the outside line
건물 배선과 보안 요건|Building cabling and security needs
저장 장치|Storage
모델과 데이터 폴더 보관|Holds model and data folders
입주사별 용량|Capacity per tenant
소프트웨어|Software
로컬 LLM 런타임, 세션, 사용량 관리|Local LLM runtime, sessions, usage tracking
이용 방식|Way of use
전력과 냉각|Power and cooling
장비 전원 공급과 발열 처리|Powers the equipment and removes heat
현장 실사 후 결정|Decided after a site survey
계산 예시: 입주사 20곳이 2슬롯씩 쓰면 40슬롯이며, GPU 4장에 해당합니다. 장애에 대비한 여유분은 별도입니다.|Example: 20 tenants with 2 slots each make 40 slots, the equivalent of 4 GPUs. Spare capacity for failures is extra.
방식|Mode
누구에게|For whom
슬롯 (예시)|Slots (example)
바로 쓰기|Use
GPU를 다뤄 본 적 없는 팀|Teams new to GPUs
로컬 LLM을 대화창이나 API로 사용|Use a local LLM by chat or API
개발하기|Build
서비스를 만드는 팀|Teams building a product
세션을 열어 코드 실행과 모델 서빙|Open sessions to run code and serve models
학습하기|Train
모델을 직접 학습하는 팀|Teams training models
시간을 예약해 GPU 단위로 사용|Reserve time and use whole GPUs
10 이상|10 or more
현장 실사|Survey
공간, 전력, 냉각, 소음, 배선을 확인합니다.|Check space, power, cooling, noise and cabling.
설계|Design
입주사 수요에 맞춰 GPU와 저장 용량을 정합니다.|Size GPUs and storage to tenant demand.
설치|Install
장비를 설치하고 접속과 보안을 점검합니다.|Install, then test access and security.
계정 발급|Accounts
입주사별 프로젝트와 슬롯 한도를 만듭니다.|Create a project and slot limit per tenant.
운영|Operate
사용량을 보고 슬롯을 다시 배분합니다.|Review usage and rebalance slots.
입주사 약 20곳과 함께하는 PoC를 계획하고 있습니다. 일정과 장소, 비용은 협의 후 정합니다.|We plan a PoC with about 20 tenant companies. Schedule, site and cost will be agreed later.
확인할 것|What we measure
방법|How
판단하는 질문|Question it answers
슬롯 사용률|Slot utilisation
콘솔 사용 기록|Console usage logs
2슬롯 기본값이 적절한가|Is 2 slots the right default?
대기 시간|Wait time
세션 요청부터 시작까지|From request to session start
GPU가 부족한 시간대가 있는가|Are there hours when GPUs run short?
응답 속도|Response speed
LLM 응답 지연 측정|LLM latency measurements
함께 써도 쓸 만한가|Is it still usable when shared?
지속 이용 의사|Intent to continue
입주사 설문과 면담|Tenant survey and interviews
유료 서비스로 이어지는가|Would tenants pay for it?
영역|Area
원칙|Principle
데이터 위치|Data location
모델과 입력 자료를 건물 안 장비에 저장|Store models and inputs on equipment in the building
계정 분리|Accounts
입주사별 프로젝트, 폴더, API 키를 분리|Separate projects, folders and API keys per tenant
GPU 공유의 한계|Limits of sharing
소프트웨어 분할은 하드웨어 격리가 아니므로, 민감한 작업은 전용 GPU 배정|Software slicing is not hardware isolation, so sensitive work gets a dedicated GPU
점검|Maintenance
원격 감시와 정기 방문 점검|Remote monitoring and scheduled visits
GPU를 한 장 통째로 받는 것과 무엇이 다른가요?|How is a slot different from a whole GPU?
슬롯은 GPU 사용 시간의 10분의 1을 나눠 받는 방식입니다. 항상 일정한 속도가 필요하면 GPU 단위 예약이 맞습니다.|A slot is a tenth of a GPU in time share. If you need steady speed at all times, reserve a whole GPU.
2슬롯으로 어떤 모델까지 돌릴 수 있나요?|What models fit in 2 slots?
모델 크기와 GPU 메모리에 따라 다릅니다. PoC에서 입주사가 쓰려는 모델로 직접 확인합니다.|It depends on model size and GPU memory. The PoC tests the models tenants actually want to use.
지금 신청할 수 있나요?|Can I apply now?
아직 운영 전이며 PoC 참여를 준비하는 단계입니다.|The service is not running yet; we are preparing the PoC.
로봇, Pod, 데이터센터 3계층 구성 그림|Three layers: robot, pod and data center
Pod 한 대를 입주사 20곳이 나눠 쓰는 그림|One pod shared by 20 tenant companies
GPU 1슬롯|GPU 1 slot
GPU 2슬롯|GPU 2 slots
GPU 10슬롯|GPU 10 slots
2슬롯|2 slots
10슬롯|10 slots
GPU 0.2장 · Pods 입주사의 시작 단위|0.2 GPU · where a Pods tenant starts
GPU 1장 · 모델 미세조정|1 GPU · model fine-tuning
GPU 4장 · 대규모 시뮬레이션|4 GPUs · large-scale simulation
콘솔에서 고를 수 있는 단위는 1·2·5·10·20·40슬롯입니다.|The console offers 1, 2, 5, 10, 20 and 40 slots.
로봇의 두뇌 연산을 로봇 안에서만 처리하기 어렵다|A robot cannot easily run all of its brain compute on board
휴머노이드 브레인|Humanoid Brain
· 로봇, 건물 안 Pod, 데이터센터가 연산을 분담 (설계 단계)|· Robot, in-building pod and data center share the compute (design stage)
GPU 슬롯 공급 · 로컬 LLM 환경 · 운영 콘솔 · Arcanes Pods · 휴머노이드 브레인|GPU slots · Local LLM environment · Operations console · Arcanes Pods · Humanoid Brain
Arcanes Pods PoC(입주사 약 20곳)로 슬롯 단위 이용을 검증하고, 휴머노이드 브레인의 기준선을 측정합니다.|Validate slot-based use through an Arcanes Pods PoC with about 20 tenants, and measure the Humanoid Brain baseline.
입주사 담당자 A(예시)|Tenant A contact (example)
공장, 병원, 지역의 여러 건물|Factories, hospitals, several buildings in a region
Arcanes Pod와 엣지 데이터센터의 차이|Arcanes Pod vs. edge data center
엣지 데이터센터|Edge data center
공유오피스 등 건물 안|Inside a building such as a shared office
지역 거점 (컨테이너형)|Regional site (containerized)
규모 (설계 예시)|Size (design example)
GPU 4장 · 40슬롯|4 GPUs · 40 slots
GPU 128장 · 1,280슬롯|128 GPUs · 1,280 slots
쓰는 곳|Who uses it
같은 건물의 입주사|Tenants in the same building
주변의 여러 건물과 고객|Several nearby buildings and customers
맡는 일|What it does
입주사의 로컬 LLM, 로봇의 작업 계획 보조|Tenant local LLMs and robot task planning support
Pod보다 큰 추론 처리|Inference larger than a pod can handle
Arcanes Pods 보기|View Arcanes Pods
휴머노이드 브레인 보기|View Humanoid Brain
전체 3계층|Three tiers
1. 로봇 온보드|1. On board
2. Arcanes Pod|2. Arcanes Pod
3. 중앙 AIDC|3. Central AIDC
균형, 관절 제어, 정지 같은 실시간 제어를 로봇 안에서 처리합니다.|Balance, joint control and stopping run inside the robot.
건물 안에서 장면 이해를 돕고 작업 순서를 계획합니다. 입주사의 로컬 LLM도 실행합니다.|Supports scene understanding and plans tasks inside the building. Also runs tenant local LLMs.
모델 학습, 대규모 시뮬레이션, 검증을 처리합니다.|Handles model training, large-scale simulation and verification.
아래 2~4번은 Pod와 중앙 AIDC의 GPU 서버를 운영하는 소프트웨어 구조입니다. 로봇 안의 실시간 제어는 포함하지 않습니다.|Sections 2 to 4 cover the software that runs GPU servers in pods and the central AIDC. Real-time control inside the robot is not included.
GPU 한 장을 소프트웨어 방식으로 10개 슬롯으로 나눕니다. 1슬롯은 GPU 0.1장입니다. 선택 단위는 1·2·5·10·20·40슬롯입니다.|Software splits one GPU into 10 slots, so 1 slot is 0.1 GPU. You can choose 1, 2, 5, 10, 20 or 40 slots.
로봇의 실시간 제어는 공유 GPU에 올리지 않습니다. 민감한 작업에는 전용 GPU를 배정합니다.|Robot real-time control never runs on a shared GPU. Sensitive jobs get a dedicated GPU.
전체는 로봇 온보드, Arcanes Pod, 중앙 AIDC의 3계층입니다. 아래 표는 Pod와 중앙 AIDC의 GPU 서버를 운영하는 소프트웨어 구조입니다.|The system has three tiers: on board, Arcanes Pod and central AIDC. The table below covers the software that runs GPU servers in pods and the central AIDC.
전체 계층|All layers
계층 선택|Choose a layer
계층이나 구성 요소를 누르면 설명이 바로 아래에 나옵니다.|Tap a layer or a component to see its details right below.
현재 단계의 구성 요소는 위 배치에서 민트색으로 표시됩니다.|Components in the current step are shown in mint above.
설계 렌더링|design rendering
서비스 소개|Overview
구성도 보기|View architecture
구성도|Architecture
고객 콘솔 열기|Open console
고객 콘솔: 세션|Console: Sessions
고객 콘솔: 모델 서빙|Console: Model serving
고객 콘솔 메뉴|Console menu
고객 콘솔|Console
운영 현황|Operations
설계 문서|Design docs
팀 운영 기록|Team activity log
팀 운영|Team
주 메뉴|Main menu
실행 환경, 자원, 데이터를 선택해 세션을 만들고 관리합니다.|Create and manage sessions by choosing environment, resources and data.
실행 중인 세션에서 코드를 실행합니다.|Run code in an active session.
데이터와 모델을 보관하는 저장 공간입니다.|Storage for your data and models.
저장한 모델을 추론 서비스로 배포합니다.|Deploy a stored model as an inference service.
프로젝트와 API 키별 사용량과 비용을 확인합니다.|Track usage and cost by project and API key.
API 키별 사용 한도와 비용 상한을 설정합니다.|Set usage limits and cost caps per API key.
가동 슬롯 (예시)|Active slots (example)
분해 보기|Exploded view
드래그로 회전|Drag to rotate
GPU를 필요한 만큼만, 효율적으로 쓰는 AI 데이터센터|An AI data center where you use exactly the GPU capacity you need
GPU 한 장당 슬롯|Slots per GPU
1슬롯의 GPU 크기|GPU share per slot
사업 추진 단계|Roadmap stages
현재 단계의 구성 요소는 위 배치에서 강조됩니다.|Components in the current step are highlighted above.
현재 단계|Current stage
사업 준비 중|Pre-launch
회사 소개|Company
Arcanes AIDC 둘러보기|Explore Arcanes AIDC
둘러보기|Explore
이용 대상|Who it's for
이용 절차|How it works
향후 일정|Roadmap
AI 팀의 과제|What AI teams face
Arcanes AIDC의 해법|How Arcanes AIDC solves it
GPU를 장 단위로 확보해야 해 초기 비용이 크다|Buying whole GPUs makes the upfront cost high
슬롯 단위 공급|Supply by the slot
GPU 1장을 10개 슬롯으로 나눠 필요한 만큼 제공|Each GPU is split into 10 slots and supplied as needed
연산 자원이 데이터 발생 현장에서 멀다|Compute is far from where data is created
AI 데이터센터|AI data center
현장에서 가까운 곳에서 연산을 처리|Processing runs close to the site
언어 모델 운영 환경을 직접 구축해야 한다|Teams must build their own LLM stack
로컬 LLM 환경과 운영 콘솔|Local LLM environment and console
실행 환경과 관리 도구를 함께 제공|Runtime and management tools come together
회사명|Company name
사업 분야|Business areas
GPU 슬롯 공급 · 로컬 LLM 환경 · 운영 콘솔|GPU slots · Local LLM environment · Operations console
상품과 자원|Products and resources
상품|Products
GPU 슬롯 공급|GPU slot supply
업무 규모에 맞는 슬롯만큼 연산 자원을 제공합니다.|Get compute in slots sized to your workload.
로컬 LLM 환경|Local LLM environment
데이터를 외부로 내보내지 않고 언어 모델을 운영하도록 지원합니다.|Run language models without sending your data outside.
운영 콘솔|Operations console
세션, 모델 서빙, 사용량을 하나의 화면에서 관리합니다.|Manage sessions, model serving and usage from one screen.
GPU 10슬롯 슬라이싱|10-slot GPU slicing
GPU 1장을 소프트웨어로 10개 슬롯으로 나눠, 작업 규모에 맞게 배정합니다.|Software divides each GPU into 10 slots and assigns them by job size.
위 구성은 이해를 돕기 위한 예시입니다.|These configurations are illustrative.
AI 스타트업|AI startups
초기 장비 투자 없이 개발과 검증을 시작하려는 팀|Teams that want to build and test without buying hardware
공유오피스 입주사|Coworking tenants
입주 팀마다 용도와 규모가 다른 공간|Spaces where each tenant's purpose and scale differ
대학·연구기관|Universities and labs
여러 실험이 GPU를 나눠 써야 하는 연구실|Labs that share GPUs across many experiments
대상|Audience
상황|Situation
모델과 데이터를 폴더에 올리기|Upload models and data to folders
슬롯과 실행 환경을 선택해 세션 만들기|Choose slots and an environment, then create a session
코드 실행 또는 모델 배포|Run code or deploy a model
사용량과 비용 확인|Check usage and cost
1단계 · 파일럿·PoC|Stage 1 · Pilot / PoC
참여 기업과 함께 슬롯 단위 이용을 검증합니다.|Validate slot-based use together with partner companies.
2단계 · AIDC 구축|Stage 2 · Build the AIDC
검증 결과를 바탕으로 시설과 장비를 확충합니다.|Expand facilities and equipment based on the findings.
3단계 · AI 반도체 확대|Stage 3 · More AI chips
TPU·NPU 등 다양한 AI 반도체를 도입합니다.|Add more AI chips such as TPUs and NPUs.
계획|Planned
시스템 설계의 세부 사항입니다.|Detailed system design.
전체 구조|System layout
분할 방식|Slicing method
요청 경로|Request paths
자원 프리셋 (예시)|Resource presets (example)
환경 이미지별 한도 (예시)|Limits by environment image (example)
GPU 한 장을 소프트웨어 방식으로 10개 슬롯으로 나눕니다. 1슬롯은 GPU 0.1장입니다.|Software splits one GPU into 10 slots. One slot is 0.1 GPU.
시스템 구성과 요청 처리 흐름입니다. Arcanes AIDC의 목표 구조를 단순화했습니다.|System components and request flow, a simplified view of the Arcanes AIDC target design.
계층별 배치|Layers
요청이 지나는 길|Request flow
구성 요소별 요약|Component summary
위 배치에서 다른 구성 요소를 누르면 내용이 바뀝니다.|Select another component above to change this.
이전 단계|Previous step
다음 단계|Next step
하는 일|What it does
연결 대상|Connects to
구성 요소|Component
계층|Layer
1. 접속|1. Access
2. 진입|2. Entry
3. 제어|3. Control
4. 연산|4. Compute
5. 상태·저장|5. State and storage
사용자가 쓰는 도구|Tools people use
외부 요청과 대용량 트래픽을 받음|Takes outside requests and heavy traffic
인증, 정책, 배치 결정|Auth, policy, placement
컨테이너 실행|Runs containers
데이터 보관|Holds data
웹 화면 제공|Serves the web UI
웹 화면|Web interface
Web UI로 로그인해 세션, 폴더, 서비스를 관리|Sign in to the web UI to manage sessions, folders and services
명령줄·코드|Command line and code
API 키로 요청에 서명해 호출|Calls with requests signed by an API key
Web UI 화면 제공, 로그인 세션 관리, API 요청에 서명해 관리 서버로 전달|Serves the web UI, keeps logins, signs API requests for the manager
앱 접속 중계|Relays app access
경로 관리기가 접속 경로를 배정하고 중계기가 Jupyter·모델 API 트래픽을 전달|A coordinator assigns routes; workers relay Jupyter and model API traffic
대용량 파일 처리|Handles large files
파일 업로드·다운로드를 관리 서버 대신 처리하고 저장 장치별 기능을 감춤|Handles uploads and downloads for the manager and hides storage differences
중앙 제어|Central control
인증, 권한과 자원 한도, 스케줄러로 배치 노드 결정, 세션 수명 관리|Auth, permissions and quotas, scheduling, session lifecycle
노드 관리자|Node manager
연산 노드마다 하나. 컨테이너 생성·삭제, CPU·GPU 할당, 상태 보고|One per node: creates and removes containers, assigns CPU and GPU, reports status
실행 컨테이너|Runtime container
사용자 코드와 Jupyter가 실제로 도는 곳. 가상 폴더가 연결됨|Where user code and Jupyter run, with virtual folders attached
영구 데이터|Persistent data
사용자, API 키, 세션 기록, 정책 저장|Stores users, API keys, session history, policies
실시간 정보·이벤트|Live state and events
상태 정보와 구성 요소 사이 이벤트 전달|Carries status and events between components
공유 설정|Shared settings
관리 서버와 노드 에이전트가 함께 보는 설정|Settings read by the manager and node agents
가상 폴더 실체|Backs virtual folders
NFS 같은 저장 장치. 노드 에이전트 노드와 파일 서버가 함께 접근|Storage such as NFS, shared by agent nodes and the file server
컨테이너 이미지|Container images
컨테이너 레지스트리|Container registry
(경로 관리)|(coordinator)
(클라이언트)|(client)
(관리 서버)|(manager)
세션마다 배정|Assigned per session
브라우저|Browser
웹 포털|Web portal
접속 게이트웨이|Access gateway
파일 서버|File server
관리 서버|Manager
노드 에이전트 노드|agent nodes
노드 에이전트|Node agent
작업 컨테이너|Work container
서비스 DB|Service DB
이벤트 캐시|Event cache
설정 저장소|Config store
공유 저장소|Shared storage
이미지 저장소|Image registry
이미지, |image, 
웹 포털 등|web portal and others
웹에서 세션 만들기|Create a session on the web
코드 실행 (CLI·SDK)|Run code (CLI / SDK)
파일 업로드|File upload
Jupyter 접속|Open Jupyter
자원과 이미지를 골라 생성 요청|Pick resources and an image, request creation
로그인 세션을 확인하고 서명해 전달|Checks the login, signs and forwards
키, 한도 확인 후 세션 기록|Checks key and limits, records the session
스케줄러가 고른 노드에 생성 지시|Tells the node chosen by the scheduler to create it
필요하면 이미지 내려받기|Pulls the image if needed
컨테이너 시작, 가상 폴더 연결|Starts the container and mounts folders
상태 이벤트 발행, 관리 서버가 받아 RUNNING 반영|Publishes status; the manager marks it RUNNING
서명한 실행 요청|Signed run request
해당 컨테이너로 전달|Forwards to the container
코드 실행 요청|Code run request
코드 실행|Code execution
출력과 종료 코드|Output and exit code
결과 반환|Returns the result
finished 또는 continued 응답|Replies finished or continued
업로드 요청|Upload request
권한 확인 요청|Permission check
파일 서버 주소와 임시 토큰 발급 (웹 포털 경유)|Issues the file server address and a temporary token (via web portal)
파일을 직접 전송|Sends the file directly
가상 폴더에 저장|Saves to the virtual folder
앱 접속 요청 (웹 포털 경유)|App access request (via web portal)
경로 관리기에 접속 경로 요청|Asks the coordinator for a route
접속 주소 안내|Returns the access address
Jupyter 트래픽|Jupyter traffic
중계기가 컨테이너로 중계|A worker relays to the container
보냄|From
받음|To
내용|Details
서버, 슬롯 배정, 세션 현황을 확인합니다.|Monitor servers, slot allocation and sessions.
요약과 서버|Summary and servers
임대 슬롯 점유|Slot occupancy
세션 목록|Sessions
서버 (연산 노드)|Servers (compute nodes)
GPU 할당 추이 (최근 2분)|GPU allocation (last 2 minutes)
GPU 분할 현황 (1칸 = 1슬롯)|GPU slicing (1 cell = 1 slot)
할당된 GPU가 없습니다|No GPU assigned
칸의 카드 배정은 보기 쉽게 단순화한 것입니다.|Cell placement per card is simplified for clarity.
비어 있음|Empty
GPU 할당|GPU assigned
CPU 할당|CPU assigned
메모리 할당|Memory assigned
진행 중 세션|Live sessions
진행 중인 세션이 없습니다|No live sessions
자동 시연 시작|Start auto demo
예시 데이터 초기화|Reset example data
세션 생성 → 모델 배포 → 복제본 확장 → 반납 순서로 보여 줍니다|Shows: create session → deploy model → scale out → release
1/4 연산 세션 생성 (GPU 5슬롯)|1/4 Create a session (5 GPU slots)
2/4 추론 서비스 배포 (GPU 2슬롯)|2/4 Deploy an inference service (2 GPU slots)
3/4 복제본 확장|3/4 Add a replica
4/4 시연 자원 반납|4/4 Release demo resources
API 키 탭에서 활성 키를 선택하세요|Choose an active key on the Keys tab
시연이 끝난 뒤 초기화하세요|Reset after the demo ends
시연 서비스 배포|Demo service deployed
시연 복제본 추가|Demo replica added
GPU (슬롯, 10슬롯 = 1장)|GPU (slots, 10 = 1 GPU)
복제본당 GPU (슬롯)|GPU per replica (slots)
GPU 한도 (슬롯)|GPU limit (slots)
프로젝트별 GPU 한도, 사용자, 활동 기록을 관리합니다.|Manage GPU limits, members and activity by project.
프로젝트·사용자|Projects and users
프로젝트별 GPU 한도|GPU limit by project
프로젝트별 사용량|Usage by project
GPU 사용 / 한도 (슬롯)|GPU used / limit (slots)
사용자 추가|Add user
새 사용자 표시 이름|Display name
콘솔에서 작업하면 여기에 기록이 남습니다.|Actions in the console are logged here.
관리자(예시)|Admin (example)
연구원 A(예시)|Researcher A (example)
관리자|Admin
사용자가 일시중지|Suspended by user
사용자|User
역할|Role
프로젝트|Project
이름을 입력하세요|Enter a name
시각|Time
경로|Path
제거|Remove
전환|Switch
사용 중|In use
추가|Add
세션 상세|Session details
새 세션|New session
① 환경|① Environment
② 자원|② Resources
③ 데이터|③ Data
자원 프리셋|Resource preset
직접 입력|Custom
환경 이미지|Environment image
CPU (코어)|CPU (cores)
메모리 (MiB)|Memory (MiB)
메모리 (GiB)|Memory (GiB)
GPU (슬롯)|GPU (slots)
노드 수|Nodes
연결 폴더 (폴더:별칭, 쉼표)|Mounts (folder:alias, …)
환경 변수 (이름=값, 쉼표)|Env vars (name=value, …)
세션 생성|Create session
아직 세션이 없습니다. 위에서 만들어 보세요.|No sessions yet. Create one above.
CPU 사용률|CPU usage
메모리 사용|Memory used
CPU 소형|CPU small
CPU 중형|CPU medium
CPU 대형|CPU large
배치 노드|Assigned node
연결 폴더|Mounted folders
환경 변수|Env vars
실행 시간 / 코드 실행|Runtime / code runs
접속 게이트웨이로 Jupyter 열기 (예시)|Open Jupyter via gateway (example)
재시작 중|Restarting
재시작|Restart
메모리 2배로 변경 중|Doubling memory
메모리 2배|Double memory
일시중지|Suspend
재개 중|Resuming
재개|Resume
종료 중|Terminating
종료됨|Terminated
정상 종료|Finished normally
종료|End
대기열 등록|queued
자원 대기 중|Waiting for resources
대기|Pending
컨테이너 준비 중|Preparing container
준비 중|Preparing
실행 중인 세션을 선택하세요|Choose a running session
실행 중인 세션|Running session
실행 중인 복제본이 없습니다|No running replica
실행 중|Running
변경 중|Resizing
일일 비용 한도 도달|Daily cost limit reached
일일 비용 한도 (USD)|Daily cost limit (USD)
일일 한도|Daily limit
오류|Error
진행 중|In progress
입력 대기|Waiting for input
(숨김 입력, 아무 가짜 값)|(hidden; type any dummy value)
빌드 완료|Build finished
완료|Finished
없음: 세션을 먼저 만드세요|None: create a session first
빌드 명령 (비우면 생략, * 기본 스크립트)|Build command (blank = skip, * = default)
실행 명령 (비우면 빌드만)|Run command (blank = build only)
빌드 또는 실행 명령을 입력하세요|Enter a build or run command
실제 명령은 실행되지 않습니다. 예:|No real commands are executed. Try:
기본 빌드 스크립트|default build script
시뮬레이션 오류|simulated error
(시뮬레이션 완료)|(simulation done)
입력을 받았습니다|Input received
입력값:|Input:
보내기|Send
실행|Run
새 폴더 이름|New folder name
최대 크기 (MiB)|Max size (MiB)
폴더 만들기|Create folder
파일 수|Files
사용량 / 최대 (MiB)|Used / max (MiB)
외부 연결|External link
생성일|Created
샘플 파일 추가|Add sample file
아니오|No
삭제할 수 없습니다|cannot be deleted
서비스가 쓰는 모델 폴더는 삭제할 수 없습니다|A model folder used by a service cannot be deleted
세션에 연결된 폴더는 삭제할 수 없습니다|A folder mounted by a session cannot be deleted
이름(공백 없이, 중복 불가)과 크기를 확인하세요|Check the name (no spaces, unique) and size
최대 크기를 넘습니다|Maximum size exceeded
폴더 생성|Folder created:
폴더 삭제|Folder deleted:
삭제|Delete
한 번 더|Confirm
새 키 발급|Issue new key
비활성화된 키입니다|this key is deactivated
비활성화|Deactivate
활성화|Activate
비활성 키의 요청 거부|rejected a request from an inactive key
이 세션의 키가 비활성 상태입니다|this session's key is inactive
비활성|Inactive
활성|Active
동시 세션 한도|Concurrent session limit
기본 노드 수|Default nodes
기본 메모리 (MiB)|Default memory (MiB)
이 키 사용|Use this key
새 서비스|New service
서비스 이름|Service name
모델 폴더|Model folder
런타임|Runtime
· GPU 1장을 10개 슬롯으로 나눠 필요한 만큼 제공|· Each GPU is split into 10 slots and supplied as needed
규모별 구성과 설비, 운영 체계를 소개합니다. 현재 운영 중인 시설은 없으며, 이미지는 설계 렌더링, 수치는 설계 예시입니다.|Configurations, facilities and operations by scale. No site is operating yet; images are design renderings and figures are design examples.
선택 규모 상세|Selected scale
냉각과 전력|Cooling and power
운영 체계|Operating model
상세 보기|View details
운영 화면 예시|Operations view (example)
시설 사양 (설계 예시)|Facility specification (design example)
설계 렌더링 · 실제 사진 아님|Design rendering · not a photo
컨테이너형 엣지 데이터센터 설계 렌더링|Design rendering: containerized edge data center
중소형 서버실 냉복도 설계 렌더링|Design rendering: cold aisle of a small–mid server room
중형 데이터홀 설계 렌더링|Design rendering: medium data hall
대형 AI 데이터센터 캠퍼스 설계 렌더링|Design rendering: large AI data center campus
칩 직접 액체냉각 설계 렌더링|Design rendering: direct-to-chip liquid cooling
UPS와 배터리실 설계 렌더링|Design rendering: UPS and battery room
엣지 설계 렌더링|Edge design rendering
중소형 설계 렌더링|Small–mid design rendering
중형 설계 렌더링|Medium design rendering
대형 설계 렌더링|Large design rendering
컨테이너형 엣지 데이터센터|Containerized edge data center
중소형 서버실 냉복도|Cold aisle, small–mid server room
중형 데이터홀|Medium data hall
대형 AI 데이터센터 캠퍼스|Large AI data center campus
칩 직접 액체냉각|Direct-to-chip liquid cooling
UPS와 배터리실|UPS and battery room
냉각수 공급 온도|Coolant supply temp.
순간 PUE|Live PUE
설치 형태|Form factor
컨테이너형 1동, 약 30 ㎡ 패드와 외부 냉각기|One container on a pad of about 30 ㎡, with an outdoor cooler
기존 건물 전산실 또는 전용 1개 층, 약 300 ㎡|Server room or one dedicated floor in an existing building, about 300 ㎡
전용 건물, 데이터홀 2~4실, 연면적 약 8,000 ㎡|Dedicated building, 2–4 data halls, about 8,000 ㎡ gross
캠퍼스, 전산동 4동과 변전 설비, 부지 약 5만 ㎡|Campus with 4 data buildings and a substation, about 50,000 ㎡ site
저압 또는 22.9 kV 인입|Low-voltage or 22.9 kV feed
154 kV 또는 22.9 kV 다회선|154 kV, or multiple 22.9 kV lines
154 kV 전용 변전소, 이중 인입|Dedicated 154 kV substation, dual feed
UPS N+1, 배터리 10분, 비상 발전기 선택|UPS N+1, 10 min battery, optional generator
UPS N+1, 비상 발전기 N+1|UPS N+1, generators N+1
UPS 2N, 비상 발전기 N+1, 연료 48시간|UPS 2N, generators N+1, 48 h fuel
UPS 2N, 비상 발전기 N+2, 연료 72시간|UPS 2N, generators N+2, 72 h fuel
후면 열교환기(액체)와 외부 냉각기|Rear-door liquid heat exchangers and an outdoor cooler
칩 직접 액체냉각과 공랭 병행, 냉복도|Direct-to-chip liquid plus air, cold aisle
칩 직접 액체냉각, CDU N+1, 열복도 차폐|Direct-to-chip liquid, CDU N+1, hot aisle containment
칩 직접 액체냉각, 냉동기와 냉각탑, 폐열 활용 검토|Direct-to-chip liquid, chillers and cooling towers, heat reuse under review
약 25 kW|About 25 kW
약 40 kW|About 40 kW
약 50 kW 이상|About 50 kW or more
서버 간 100~400 Gbps, 외부 회선 2중|100–400 Gbps between servers, dual external lines
서버 간 400 Gbps, 외부 회선 2중|400 Gbps between servers, dual external lines
InfiniBand 또는 Ethernet 400~800 Gbps|InfiniBand or Ethernet, 400–800 Gbps
800 Gbps급 다단 구성, 통신사 3곳 이상|Multi-tier 800 Gbps class, 3 or more carriers
NVMe 공유 저장소 0.1~0.5 PB|0.1–0.5 PB shared NVMe
병렬 파일 시스템 1~3 PB|1–3 PB parallel file system
병렬 파일 시스템 10 PB 이상, 객체 저장소|10+ PB parallel file system, object storage
병렬 파일 시스템 50 PB 이상, 객체 저장소|50+ PB parallel file system, object storage
가스계 소화, 출입 통제, CCTV|Gas fire suppression, access control, CCTV
가스계 소화, 조기 연기 감지, 2단계 출입 인증|Gas suppression, early smoke detection, two-factor entry
구역별 가스계 소화, 생체 인증, 보안 요원|Zoned gas suppression, biometrics, guards
동별 방화 구획, 외곽 울타리, 24시간 경비|Fire compartments per building, perimeter fence, 24 h security
원격 관제, 필요할 때 현장 방문|Remote monitoring, site visits as needed
주간 상주, 야간 원격 관제와 당직|Staffed by day; remote monitoring and on-call at night
24시간 3교대 상주|On site 24/7 in three shifts
24시간 상주 관제센터와 분야별 전담팀|24/7 operations center with specialist teams
운영 인력|Staffing
방재·보안|Fire safety and security
스토리지|Storage
네트워크|Network
랙당 전력|Power per rack
냉각 방식|Cooling
전력 이중화|Power redundancy
수전|Utility feed
CDU가 냉각수의 온도와 압력을 조절|A CDU controls coolant temperature and pressure
파란 배관으로 차가운 냉각수를 서버에 공급|Blue pipes carry cold coolant to the servers
냉각판이 GPU와 CPU의 열을 직접 흡수|Cold plates take heat directly from GPUs and CPUs
빨간 배관으로 데워진 물을 회수해 외부에서 식힘|Red pipes return warm water to be cooled outside
변전 설비에서 전압을 낮춰 건물에 공급|The substation steps voltage down for the building
UPS가 순간 정전과 전압 변동을 차단|The UPS rides through dips and voltage swings
정전이 이어지면 배터리가 버티는 동안 발전기 기동|In longer outages, generators start while batteries hold
분전반과 랙 PDU에서 전력 사용량을 계측|Panels and rack PDUs meter power use
감시 항목과 경보 기준 (예시)|Monitored items and alarm limits (example)
정상 범위|Normal range
경보 시 조치|Response to alarm
냉각 설비 점검, 부하 분산|Check cooling, spread load
CDU 예비기 전환|Switch to standby CDU
누수 감지|Leak detection
감지 없음|No leak
해당 랙 밸브 차단, 작업 이전|Shut rack valves, move jobs
UPS 부하율|UPS load
80% 이하|80% or less
배치 제한, 부하 조정|Limit placement, rebalance load
GPU 온도|GPU temperature
83 °C 이하|83 °C or less
작업 속도 제한, 노드 점검|Throttle jobs, inspect node
정기 점검|Routine checks
주기|Frequency
매일|Daily
매주|Weekly
매월|Monthly
매년|Yearly
경보 확인, 전력·냉각 추이 검토, 장애 장비 교체 접수|Review alarms and power/cooling trends; log parts to replace
백업 복구 시험, 펌웨어와 보안 패치 검토|Test restores; review firmware and security patches
UPS·배터리 점검, 발전기 시험 운전, 냉각수 수질 확인|Inspect UPS and batteries, test-run generators, check coolant quality
정전 전환 훈련, 소방 설비 정밀 점검, 용량 계획 갱신|Outage transfer drill, full fire system inspection, capacity plan update
장애 대응 순서|Incident response
자동 감지와 담당자 호출|Automatic detection and paging
영향 범위 확인과 작업 이전|Confirm impact and move jobs
원인 차단과 예비 설비 전환|Isolate the cause, switch to standby equipment
복구 확인 후 고객 안내|Verify recovery, then notify customers
원인 분석과 재발 방지 기록|Root-cause analysis and prevention record
규모별 구성과 운영 화면입니다. 아직 운영 중인 시설은 없으며, 모든 값은 설계 예시입니다.|Configurations and operations view by scale. No facility is in operation yet; all values are design examples.
데이터센터 보기|View data centers
데이터센터|Data centers
규모별 구성|By scale
운영 화면 예시|Operations view (example)
운영 화면 보기|Open operations view
시설 목록|Facilities
모의 데이터가 2초마다 바뀝니다.|Simulated data updates every 2 seconds.
0.5 MW 미만|Under 0.5 MW
20 MW 이상|20 MW and above
0.5 ~ 3 MW|0.5 to 3 MW
3 ~ 20 MW|3 to 20 MW
현장 가까이에서 추론|Inference close to the site
기업 전용 추론과 소규모 학습|Dedicated inference and small-scale training
모델 학습과 대규모 서비스|Model training and large services
초거대 모델 학습|Frontier-scale model training
공장, 병원, 공유오피스|Factories, hospitals, coworking
AI 스타트업, 대학, 연구기관|AI startups, universities, labs
AI 기업, 클라우드 사업자|AI companies, cloud providers
대형 플랫폼, 국가 사업|Large platforms, national programs
엣지 예시 사이트|Edge sample site
중소형 예시 센터|Small–mid sample center
중형 예시 센터|Medium sample center
대형 예시 캠퍼스|Large sample campus
엣지 배치 개념도|Edge layout sketch
중소형 배치 개념도|Small–mid layout sketch
중형 배치 개념도|Medium layout sketch
대형 배치 개념도|Large layout sketch
엣지|Edge
중소형|Small–mid
중형|Medium
대형|Large
전력 사용 (IT)|Power draw (IT)
GPU 사용률|GPU utilization
사용 중 슬롯|Slots in use
냉기 온도|Cold aisle temp.
설계 예시|Design example
IT 전력|IT power
목표 PUE|Target PUE
랙 수|Racks
주요 용도|Main use
주요 고객|Main customers
항목|Item
구분|Scale
시설명|Facility
위치|Location
미정|TBD
계획 (예시)|Planned (example)
GPU 운영 현황 보기|View GPU operations
랙|Racks
슬롯 수|Slots
다음: 세션 만들기|Next: Create a session
다음: 코드 실행|Next: Run code
다음: 모델 배포|Next: Deploy a model
다음: 사용량 확인|Next: Check usage
운영 현황에서 보기|View in Operations
사용량 확인|Check usage
키 한도 설정|Set key limits
프로젝트 한도 설정|Set project limits
키별 비용 보기|View cost by key
이 키로 세션 만들기|Create a session with this key
다음 작업|Next actions
이 세션에서 코드 실행|Run code in this session
세션에 연결|Mount in session
모델로 배포|Deploy as model
세션 만들러 가기|Create a session
새 세션 만들기|New session
모델 서비스 관리|Manage model services
프로젝트 한도|Project limits
설계 문서 보기|View design docs
콘솔에서 직접 해보기|Try it in the console
사용량 보기|View usage
운영 현황 보기|View operations
새 세션에 폴더를 연결했습니다|Folder mounted for the new session
일일 비용 한도에 도달했습니다. 키페어에서 한도를 올리세요|Daily cost limit reached. Raise it on the Keys tab
복사할 수 없어 아래에 표시했습니다|Could not copy; shown below
런타임 / 모델|Runtime / Model
프리셋|Preset
업로드|upload
배포한 서비스가 없습니다.|No services deployed.
서비스 목록|Services
서비스 배포|Service deployed:
복제본 × 슬롯|Replicas × slots
복제본 +1|Replica +1
복제본 추가|replica added
복제본 감소|replica removed
추론 요청|inference request
시험 호출|Test call
배포|Deploy
중지|Stopped
요청|Requests
(예시 응답)|(example response)
이름, 모델 폴더, GPU를 확인하세요|Check the name, model folder and GPU
남은 GPU 자원이 없습니다|No GPU capacity left
API 키별 비용 (가상 단가, 연산 세션만)|Cost by API key (virtual rates, sessions only)
세션 수|Sessions
세션 실행 시간|Session runtime
현재 GPU (슬롯)|Current GPU (slots)
누적 비용|Total cost
CSV 복사|Copy CSV
복사했습니다|Copied
복사할 수 없습니다|Copy failed
가상 폴더는 세션당 5개까지입니다|Up to 5 virtual folders per session
없는 폴더:|No such folder:
자원 값을 확인하세요|Check the resource values
세션을 만들었습니다|Session created
자원이 부족해 대기열에 넣었습니다|Not enough resources; added to the queue
자원이 부족해 재개할 수 없습니다|Not enough resources to resume
이미지 메모리 한도입니다|Image memory limit reached
늘릴 자원이 없습니다|No resources left to scale up
접속 게이트웨이 경로가 열렸다고 가정합니다|Assuming the gateway route is open
배치:|placed on
접속|access
이전|Prev
다음|Next
단계|Step
화면|Screen
세션|Sessions
배치 실행|Batch run
폴더|Folders
모델 서빙|Model serving
사용량|Usage
키페어|Keys
비용|Cost
한도|Limit
상태|Status
작업|Actions
이름|Name
이미지|Image
자원|Resources
경과|Elapsed
노드|Node
메모리|Memory
코어|cores
슬롯|slots
생성|Create
키|Key
예|Yes`.split('\n').map(l=>l.split('|')).sort((a,b)=>b[0].length-a[0].length);
const HAN=/[가-힣]/;
const en=s=>{if(!HAN.test(s))return s;const t=s.trim(),hit=D.find(p=>p[0]===t);if(hit)return s.replace(t,()=>hit[1]);
 for(const[a,b]of R)s=s.replace(a,b);for(const[a,b]of D){if(!HAN.test(s))break;s=s.split(a).join(b)}return s};
let lang='en';try{if(localStorage.getItem('arcanes-lang')==='ko')lang='ko'}catch(e){}
const IMG={'assets/llm.webp':'assets/llm-en.webp','assets/console.webp':'assets/console-en.webp'};
const ATTR=['aria-label','title','placeholder','alt'],seen=new WeakMap();
/* 원문(한글)을 기억해 두고 언어에 맞게 씀 */
function put(node,key,get,set){const m=seen.get(node)||seen.set(node,{}).get(node),now=get();if(now==null)return;
 let r=m[key];if(!r||now!==r.out)r=m[key]={ko:now};r.out=lang==='en'?(key==='src'?IMG[r.ko]||r.ko:en(r.ko)):r.ko;if(now!==r.out)set(r.out)}
function walk(n){
 if(n.nodeType===3){if(!n.parentNode||/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName))return;put(n,'text',()=>n.nodeValue,v=>n.nodeValue=v);return}
 if(n.nodeType!==1||/^(SCRIPT|STYLE)$/.test(n.nodeName))return;
 if(n.nodeName==='OPTION'&&!n.hasAttribute('value'))n.setAttribute('value',n.textContent);
 for(const a of ATTR)if(n.hasAttribute(a))put(n,a,()=>n.getAttribute(a),v=>n.setAttribute(a,v));
 if(n.nodeName==='IMG')put(n,'src',()=>n.getAttribute('src'),v=>n.setAttribute('src',v));
 for(const c of n.childNodes)walk(c)}
function paint(){document.documentElement.lang=lang;for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',b.dataset.lang===lang)}
new MutationObserver(list=>{for(const m of list){if(m.type==='childList')m.addedNodes.forEach(walk);else walk(m.target)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(!b)return;lang=b.dataset.lang;try{localStorage.setItem('arcanes-lang',lang)}catch(x){}paint();walk(document.body)});
paint();walk(document.body);
})();
