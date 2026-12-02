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
- **잘 안 된 점**: 처음 세션에서 GitHub 푸시 권한이 없어 푸시가 거부됨 → Claude GitHub App 설치/연결 후 해결 (사람이 직접 해야 하는 단계)
