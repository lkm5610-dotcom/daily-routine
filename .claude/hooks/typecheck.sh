#!/usr/bin/env bash
# PostToolUse 훅: Claude 가 .ts/.tsx 파일을 수정할 때마다 타입 검사를 돌려
# 오류가 있으면 Claude 에게 되돌려 보낸다(exit 2). 통과하면 조용히 넘어간다.
input=$(cat)
file=$(printf '%s' "$input" | sed -n 's/.*"file_path"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -1)
case "$file" in
  *.ts|*.tsx) ;;
  *) exit 0 ;;
esac
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
if ! out=$(npx tsc --noEmit 2>&1); then
  echo "타입 검사 실패 ($file 수정 후):" >&2
  echo "$out" | head -20 >&2
  exit 2
fi
exit 0
