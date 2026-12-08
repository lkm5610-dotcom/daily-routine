// 브라우저 자동화 E2E 테스트: 가입 → 습관 추가 → 체크 → 서버 검증 → 통계 → 로그아웃
// 사용법: BASE_URL=https://daily-routine-mocha.vercel.app node scripts/e2e.cjs
//   (BASE_URL 생략 시 http://localhost:3000, SHOT_DIR 지정 시 화면 캡처 저장)
const { chromium } = require("playwright");

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const SHOT_DIR = process.env.SHOT_DIR;
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
  const shot = async (n) => SHOT_DIR && page.screenshot({ path: `${SHOT_DIR}/${n}.png`, fullPage: true });

  await page.goto(`${BASE}/`);
  check("비로그인 → /login 이동", page.url().endsWith("/login"));
  await shot("01-login");

  await page.click("text=회원가입");
  await page.fill("input[type=email]", `e2e.${Date.now()}@gmail.com`);
  await page.fill("input[type=password]", "e2e-test-1234");
  await page.click('button:has-text("가입하기")');
  await page.waitForURL(`${BASE}/`, { timeout: 20000 }).catch(() => {});
  check("회원가입 후 오늘 화면 진입", page.url() === `${BASE}/`);

  await page.goto(`${BASE}/habits`);
  for (const [name, preset] of [["물 2L 마시기", "매일"], ["논문 1편 읽기", "평일"], ["대청소", "주말"]]) {
    await page.fill('input[placeholder^="예:"]', name);
    await page.click(`button:has-text("${preset}")`);
    await page.click('button:has-text("추가하기")');
    await page.waitForSelector(`text=${name}`);
  }
  check("습관 3개 추가", (await page.locator("text=내 습관 3개").count()) === 1);

  await page.goto(`${BASE}/`);
  await page.waitForSelector("h1");
  const before = await page.locator("h1").textContent();
  await page.locator('button[aria-label="체크"]').first().click();
  await page.waitForResponse((r) => r.url().endsWith("/api/habits") && r.request().method() === "GET");
  check("오늘 습관 체크", (await page.locator("h1").textContent()) !== before);

  const api = await page.evaluate(async () => {
    const post = async (url, body) => {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      return r.status;
    };
    const h = (await (await fetch("/api/habits")).json()).habits[0];
    return {
      future: await post("/api/check-ins", { habitId: h.id, date: "2099-01-01", done: true }),
      old: await post("/api/check-ins", { habitId: h.id, date: "2020-01-01", done: true }),
      badDate: await post("/api/check-ins", { habitId: h.id, date: "abc", done: true }),
      dup1: await post("/api/check-ins", { habitId: h.id, done: true }),
      dup2: await post("/api/check-ins", { habitId: h.id, done: true }),
      emptyName: await post("/api/habits", { name: "", days: [] }),
    };
  });
  check("미래 날짜 체크 차단", api.future === 400);
  check("7일 이전 날짜 체크 차단", api.old === 400);
  check("잘못된 날짜 형식 차단", api.badDate === 400);
  check("같은 날 중복 체크 허용 안 함(멱등)", api.dup1 === 200 && api.dup2 === 200);
  check("빈 이름 습관 추가 차단", api.emptyName === 400);

  await page.goto(`${BASE}/stats`);
  await page.waitForSelector("text=최근 20주");
  check("통계 화면 표시", true);

  await page.click('button:has-text("로그아웃")');
  await page.waitForURL(/\/login/);
  const status = await page.evaluate(async () => (await fetch("/api/habits")).status);
  check("로그아웃 후 API 401", status === 401);

  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
