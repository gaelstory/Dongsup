#!/usr/bin/env bash
# run-all.sh [pattern] : generate every prompts/<slug>__<name>.txt that has no photo-src/<slug>/<name>.png yet, 3 at a time
HERE="$(cd "$(dirname "$0")" && pwd)"
PAT="${1:-*}"
ls "$HERE"/prompts/$PAT.txt | while read f; do
  key="$(basename "$f" .txt)"; slug="${key%%__*}"; name="${key##*__}"
  [ -f "$HERE/photo-src/$slug/$name.png" ] && continue
  echo "$f"
done | xargs -P 3 -I{} bash -c 'f="{}"; key="$(basename "$f" .txt)"; slug="${key%%__*}"; name="${key##*__}"; mkdir -p "'"$HERE"'/photo-src/$slug"; "'"$HERE"'/gen-one.sh" "$key" "$f"; [ -f "'"$HERE"'/out/$key.png" ] && cp "'"$HERE"'/out/$key.png" "'"$HERE"'/photo-src/$slug/$name.png"'
echo DONE
