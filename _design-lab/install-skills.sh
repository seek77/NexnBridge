#!/usr/bin/env bash
# Installs the design skills we evaluated as useful for Nex & Bridge into ~/.claude/skills.
# Usage: bash _design-lab/install-skills.sh   (needs git; Node 22+ and Python 3 for the skills' scripts)
# Skipped on purpose: anthropics/skills (frontend-design etc. already ship with Claude Code / Claude.ai),
# VoltAgent/awesome-design-md (reference docs, not a skill; several files carry the getdesign.md licence),
# enesozturk/dimensional-drawing (niche; install only if we need component spec sheets).
set -euo pipefail
DEST="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$DEST"
clone(){ git clone -q --depth 1 "https://github.com/$1" "$TMP/$2"; }

clone pbakaus/impeccable impeccable                       # self-review / critique / polish (Apache-2.0)
cp -r "$TMP/impeccable/plugin/skills/impeccable" "$DEST/"

clone Leonxlnx/taste-skill taste                          # taste / art direction (MIT, ~120 MB)
cp -r "$TMP/taste/skills/taste-skill" "$DEST/design-taste-frontend"
cp -r "$TMP/taste/skills/taste-copywriting" "$DEST/"

clone nextlevelbuilder/ui-ux-pro-max-skill uupm           # UX rules + searchable data (MIT)
cp -r "$TMP/uupm/.claude/skills/ui-ux-pro-max" "$DEST/"

clone Nutlope/hallmark hallmark                           # landing pages + sloplint (MIT)
cp -r "$TMP/hallmark/skills/hallmark" "$DEST/"

clone emilkowalski/skills emil                            # motion craft (MIT)
for s in animate review-animations find-animation-opportunities choreograph animation-vocabulary emil-design-eng; do
  cp -r "$TMP/emil/skills/$s" "$DEST/emil-$s"
done

clone kaankiziltug/logo-design-skill logo                 # logo process + SVG test scripts (MIT)
cp -r "$TMP/logo/skills/logo-design" "$DEST/"

clone greensock/gsap-skills gsap                          # official GSAP (MIT)
cp -r "$TMP/gsap/skills/"* "$DEST/"

echo "Installed into $DEST:"; ls "$DEST"
