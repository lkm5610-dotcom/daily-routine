# AI 협업 기록

도구: Claude Code (클라우드 세션)

각 단계마다 **무엇을 시켰는지 / AI가 한 일 / 잘 안 된 점과 해결**을 기록합니다.

---

## 1단계. 기획 및 주제 선정
- **요청**: 과제 요건(웹앱·프런트·백엔드·DB·GitHub·배포)을 주고 기술 스택과 주제 추천을 요청
- **AI가 한 일**: Next.js + Supabase + Vercel 조합 제안, 분야별 주제·저장소 이름 후보 제시
- **결정**: 습관 트래커(`daily-routine`)로 확정. 기능 범위(오늘 체크, 습관 관리, 통계, 로그인) 합의
- **배운 점 / 잘 안 된 점**: 저장소 생성 시 이름을 `Final-test`로 하려다 AI 리뷰를 받고 배포 URL을 고려해 `daily-routine`으로 변경. 해시 알고리즘은 호환성 때문에 SHA-1 유지

## 2단계. 프로젝트 초기 세팅
- **요청**: 빈 저장소에 Next.js 프로젝트 뼈대 생성
- **AI가 한 일**: `create-next-app`(TypeScript, Tailwind, App Router, src 디렉터리)으로 생성, `.env.example`·README·본 기록 파일 작성, 빌드 확인
- **잘 안 된 점**: 첫 푸시가 거부됨. 처음엔 GitHub App 권한 문제로 판단해 App 설치 화면을 확인했으나(이미 All repositories로 설치되어 Save가 비활성 상태였음), 실제 원인은 세션 환경이 바뀌며 원격 저장소(`origin`) 설정이 빠져 있던 것 → `git remote add origin` 후 푸시 성공
- **교훈**: 오류 메시지("Could not read from remote repository")만 보고 원인을 단정하지 말고 `git remote -v` 등으로 상태부터 확인할 것

## 3단계. Supabase 프로젝트 생성 (사람이 직접 수행, AI가 화면별 안내)
- **요청**: 각 설정 화면을 캡처해 보여 주며 무엇을 선택할지 질문
- **최종 설정**
  | 항목 | 값 |
  |---|---|
  | Organization | `lkm5610-dotcom` (Free) |
  | Project name | `daily-routine` |
  | Region | Asia-Pacific |
  | Enable Data API | 켬 |
  | Grant API access to new tables automatically | 켬 (처음엔 꺼져 있었음 → AI 조언으로 켬) |
  | Enable RLS on new tables automatically | 켬 |
  | GitHub 연동 | 사용 안 함 |
  | DB 비밀번호 | 별도 보관 (저장소에 기록하지 않음) |
- **잘 안 된 점**: 처음 조직 선택 화면에서 "프로젝트 생성 권한 없음" 경고가 표시됨 → 조직 선택을 다시 확인하여 해결
- **예상과 다르게 된 점**: Region에서 Asia-Pacific을 골랐는데 서울이 아닌 **Oceania (Sydney)**가 배정됨. 습관 체크 앱에선 지연 차이가 체감되지 않아 그대로 진행
- **배운 점**: "Grant API access"가 꺼져 있으면 테이블을 만들어도 앱에서 권한 오류가 남. 공개 노출은 RLS 정책으로 통제하는 것이 Supabase 표준 방식

## 4단계. DB 스키마 설계
- **요청**: 습관 트래커에 필요한 테이블과 보안 정책 SQL 작성
- **AI가 한 일**: `supabase/schema.sql` 작성
  - `habits`(이름·이모지·색상·반복 요일), `check_ins`(습관×날짜 체크 기록)
  - DB 수준 검증: 이름 길이, 색상 형식, 요일 범위 CHECK 제약 / `unique(habit_id, date)`로 중복 체크 방지
  - RLS: 본인 행만 조회·수정, 체크 기록은 본인 습관에만 추가 가능
  - 비로그인(anon) 역할의 테이블 접근 차단
- **설계 메모**: 반복 요일을 별도 테이블 대신 `smallint[]` 배열로 저장해 구조를 단순화

## 5단계. 앱 본체 구현 (로그인 · API · 화면)
- **요청**: 합의한 기능 범위대로 로그인, 백엔드 API, 오늘/습관 관리/통계 화면 구현. Supabase 키를 기다리는 동안 키 없이 가능한 부분부터 진행
- **AI가 한 일**
  - 핵심 로직을 먼저 분리해 단위 테스트(vitest 9개)부터 통과시킨 뒤 화면 작업
    - `src/lib/date.ts`: KST 기준 날짜 계산
    - `src/lib/streak.ts`: 연속 기록 / 최장 기록 / 30일 달성률
  - 백엔드 API (Next.js Route Handlers)
    | API | 역할 | 서버 검증 |
    |---|---|---|
    | `GET/POST /api/habits` | 목록(+통계) / 추가 | 이름 1~50자, 색상 형식, 요일 0~6, 최대 20개 |
    | `PATCH/DELETE /api/habits/:id` | 수정·보관 / 삭제 | UUID 형식, 본인 습관(RLS) |
    | `POST /api/check-ins` | 체크 / 해제 | 미래 날짜 금지, 7일 이전 수정 금지, 쉬는 요일 금지, 생성일 이전 금지, 중복 방지 |
    | `GET /api/stats` | 히트맵·요약 통계 | 로그인 필수 |
  - Supabase Auth(이메일+비밀번호), 미들웨어로 비로그인 사용자를 `/login`으로 이동
  - 화면: 오늘(진행률 링, 체크, 최근 7일 점 눌러 지난 기록 수정) / 습관 관리(이모지·색상·요일 프리셋, 순서 변경, 보관·복원·삭제) / 통계(요약 타일, 20주 히트맵, 습관별 달성률)
- **AI가 미리 잡아낸 함정**
  - Vercel 서버는 UTC로 동작 → `new Date()`를 그대로 쓰면 한국 시간 자정~오전 9시 사이에 날짜가 하루 어긋남. 모든 날짜를 KST 문자열로 통일
  - "오늘 아직 체크 안 함"을 실패로 세면 아침마다 연속 기록이 0으로 보이는 문제 → 오늘은 판정에서 보류하도록 규칙화하고 테스트로 고정
  - 쉬는 요일(예: 평일 습관의 주말)은 연속을 끊지 않도록 처리
