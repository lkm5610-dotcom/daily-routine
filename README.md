# daily-routine

매일 루틴을 체크하고 연속 기록(streak)을 관리하는 습관 트래커 웹앱입니다. (AI 코딩 도구 활용 기말 과제)

**🔗 배포 주소: https://daily-routine-mocha.vercel.app**

## 기술 스택
| 구분 | 사용 기술 |
|---|---|
| 프런트엔드 | Next.js (App Router), React, Tailwind CSS |
| 백엔드 | Next.js API Routes (입력 검증, 연속 기록 계산) |
| 데이터베이스 | Supabase (Postgres + Auth + RLS) |
| 배포 | Vercel |

## 주요 기능
- 오늘 할 습관 체크 및 달성률
- 습관 추가/수정/삭제, 반복 요일 설정
- 연속 일수·최장 기록, 달력 히트맵 통계
- 로그인 사용자별 데이터 분리 (RLS)

## 화면
| 로그인 | 오늘 | 습관 관리 | 통계 |
|---|---|---|---|
| ![로그인](docs/screenshots/01-login.png) | ![오늘](docs/screenshots/02-today.png) | ![습관 관리](docs/screenshots/03-habits.png) | ![통계](docs/screenshots/04-stats.png) |

## 로컬 실행
```bash
npm install
cp .env.example .env.local   # Supabase 값 입력
npm run dev
npm test                     # 연속 기록 계산 단위 테스트
```

DB 테이블과 보안 정책은 `supabase/schema.sql`을 Supabase SQL Editor에서 실행해 만듭니다.

## 테스트
- 단위 테스트: `npm test` (연속 기록·날짜 계산 9개)
- E2E 테스트: `BASE_URL=https://daily-routine-mocha.vercel.app node scripts/e2e.cjs` (가입~로그아웃 11개 항목, Playwright 필요)

## Claude Code 설정 (AI 협업 도구)
| 파일 | 역할 |
|---|---|
| [`CLAUDE.md`](./CLAUDE.md) | 프로젝트 구조·규칙(KST 날짜, 검증 유지, 키 관리)을 매 세션 자동으로 Claude에게 전달 |
| [`.claude/skills/e2e-test/SKILL.md`](./.claude/skills/e2e-test/SKILL.md) | "테스트해 줘" 요청 시 단위 → E2E 테스트를 정해진 절차로 실행하는 스킬 |
| [`.claude/settings.json`](./.claude/settings.json) + [`.claude/hooks/typecheck.sh`](./.claude/hooks/typecheck.sh) | Claude가 .ts/.tsx를 수정할 때마다 타입 검사를 자동 실행해 오류를 즉시 되돌려 주는 훅 |

AI와의 협업 과정은 [AI_COLLABORATION_LOG.md](./AI_COLLABORATION_LOG.md)에 기록합니다.
