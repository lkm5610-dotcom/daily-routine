# daily-routine — Claude 작업 지침

매일 루틴을 체크하고 연속 기록(streak)을 관리하는 습관 트래커. Next.js 15(App Router) + Supabase + Vercel.
배포: https://daily-routine-mocha.vercel.app

## 구조
- `src/lib/date.ts` — 날짜 유틸. **모든 날짜는 KST 기준 `YYYY-MM-DD` 문자열**로 다룬다 (Vercel 서버는 UTC)
- `src/lib/streak.ts` — 연속/최장 기록, 30일 달성률 (테스트: `streak.test.ts`)
- `src/lib/validation.ts` — 습관 입력 검증 (DB CHECK 제약과 규칙을 맞출 것)
- `src/app/api/**` — 백엔드 API. 모든 핸들러는 `requireUser()` 로 로그인 확인부터
- `src/components/*` — 화면 (오늘 / 습관 관리 / 통계)
- `supabase/schema.sql` — 테이블·RLS 정책. 스키마를 바꾸면 이 파일도 갱신하고 SQL Editor 에서 재실행 안내

## 규칙
- 연속 기록 규칙: 쉬는 요일은 건너뜀, 오늘 미체크는 끊김으로 보지 않음, 생성일 이전은 계산 안 함. 바꾸면 테스트부터 수정
- 체크 API 검증(미래 날짜·7일 초과·쉬는 요일·생성일 이전 금지)을 클라이언트만 믿고 빼지 말 것
- 키: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`(publishable) 만 사용. `.env.local` 은 커밋 금지, service_role/secret 키는 코드에 넣지 않는다
- UI 문구는 한국어, 모바일(폭 390px) 기준으로 확인
- 커밋 메시지: `feat:` / `fix:` / `docs:` / `chore:` 접두사 + 한국어 요약

## 확인 명령
- `npm test` (단위) · `npx tsc --noEmit` · `npm run lint` · `npm run build`
- 기능 변경 후 E2E: `.claude/skills/e2e-test` 스킬 참고
- 작업 내용은 `AI_COLLABORATION_LOG.md` 에 단계별로 기록
