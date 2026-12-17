#!/usr/bin/env bash
# 매일 디자인 리포트용 필수 스킬 설치 (확인한 커밋으로 고정, MIT 라이선스)
# - refero-design : Anti-AI-slop 규칙·체크리스트·타이포/색/모션 참고자료 (referodesign/refero_skill)
# - superdesign   : anti-slop-gate.mjs / contrast-gate.mjs 자동 점검 스크립트 (cskwork/superdesign-skill)
set -euo pipefail
T=$(mktemp -d); mkdir -p ~/.claude/skills
fetch() { git -C "$T" clone -q --filter=blob:none "https://github.com/$1" "$2" && git -C "$T/$2" checkout -q "$3"; }
fetch referodesign/refero_skill refero 89174b8
fetch cskwork/superdesign-skill superdesign 23013e1
rm -rf ~/.claude/skills/refero-design ~/.claude/skills/superdesign
cp -r "$T/refero/skills/refero-design" "$T/superdesign/skills/superdesign" ~/.claude/skills/
rm -rf "$T"; echo "installed: refero-design@89174b8 superdesign@23013e1"
