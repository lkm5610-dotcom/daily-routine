---
name: e2e-test
description: daily-routine 앱을 실제 브라우저로 끝까지 눌러 보는 E2E 테스트. 기능을 바꾼 뒤, 배포 직후, 또는 "테스트해 줘 / 배포 사이트 확인해 줘" 요청 시 사용한다.
---

# E2E 테스트 스킬

가입 → 습관 3개 추가 → 오늘 체크 → 서버 검증(400) → 통계 → 로그아웃 후 401 까지
`scripts/e2e.cjs` 로 자동 확인한다.

## 절차
1. 대상 정하기
   - 로컬: `npm run dev` 를 백그라운드로 띄우고 `BASE_URL=http://localhost:3000`
     - 클라우드 작업 환경처럼 프록시를 거치는 곳에서는 `NODE_USE_ENV_PROXY=1 npm run dev`
       (Node 의 fetch 가 프록시 설정을 읽지 않아 서버 쪽 Supabase 호출이 실패함)
   - 배포: `BASE_URL=https://daily-routine-mocha.vercel.app`
2. 단위 테스트 먼저: `npm test` (연속 기록 계산)
3. E2E 실행: `BASE_URL=... node scripts/e2e.cjs`
   - 화면 캡처가 필요하면 `SHOT_DIR=<폴더>` 추가
4. 결과 보고: PASS/FAIL 표로 요약. FAIL 이 있으면 원인(코드/환경)을 구분해서 보고하고, 코드 문제면 고친 뒤 재실행

## 주의
- 테스트마다 `e2e.<시각>@gmail.com` 계정이 Supabase 에 생긴다. 필요하면 대시보드 Authentication > Users 에서 정리
- `ERR_TUNNEL_CONNECTION_FAILED` 콘솔 오류는 폰트 CDN 차단(작업 환경 한정)으로, 앱 오류가 아니다
