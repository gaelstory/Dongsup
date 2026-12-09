#!/usr/bin/env bash
# Generate one image with Codex CLI's built-in image generation (ChatGPT subscription login, no API key).
#   gen-one.sh <name> <prompt-file>
# Writes out/<name>.png (the generated file as is) and logs/<name>.log
# Needs: codex CLI logged in with `codex login --device-auth` (ChatGPT plan). Codex never runs shell commands here (-s read-only).
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
NAME="$1"; PROMPT_FILE="$2"
mkdir -p "$HERE/out" "$HERE/logs" "$HERE/work/$NAME"
PROMPT="$(cat "$PROMPT_FILE")"
INSTR="Use your built-in image generation tool exactly once to create the image described below. Do not draw it with code, SVG, or any other tool, and do not run any shell commands. When it is generated, reply with the path of the saved image file and nothing else.

IMAGE PROMPT:
${PROMPT}"
timeout 600 codex exec --skip-git-repo-check -s read-only -C "$HERE/work/$NAME" "$INSTR" > "$HERE/logs/$NAME.log" 2>&1
RC=$?
# codex saves generated images under ~/.codex/generated_images/<session>/; take the path it printed
F=$(grep -oE '[^ "'"'"']*generated_images[/\\][^ "'"'"']*\.png' "$HERE/logs/$NAME.log" | tail -1)
rm -f "$HERE/out/$NAME.png"
[ -n "$F" ] && [ -f "$F" ] && cp "$F" "$HERE/out/$NAME.png"
if [ -f "$HERE/out/$NAME.png" ]; then echo "OK $NAME"; else echo "FAIL $NAME rc=$RC (see logs/$NAME.log)"; fi
