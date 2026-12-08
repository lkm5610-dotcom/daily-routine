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

## 로컬 실행
```bash
npm install
cp .env.example .env.local   # Supabase 값 입력
npm run dev
npm test                     # 연속 기록 계산 단위 테스트
```

DB 테이블과 보안 정책은 `supabase/schema.sql`을 Supabase SQL Editor에서 실행해 만듭니다.

AI와의 협업 과정은 [AI_COLLABORATION_LOG.md](./AI_COLLABORATION_LOG.md)에 기록합니다.
