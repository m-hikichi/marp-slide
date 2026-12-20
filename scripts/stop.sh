#!/usr/bin/env bash
# shortcut: match the CLI's atomic, pretty-printed state until its serialization changes.
state=.slide-work/run-state.json
[[ -e "$state" ]] || exit 0
if [[ ! -f "$state" || -L "$state" || -L .slide-work || ! -r "$state" ]]; then
  echo "marp-slide: unable to verify run state" >&2
  exit 0
fi
[[ $CLAUDE_CODE_SESSION_ID =~ ^[a-zA-Z0-9_-]+$ ]] || exit 0
if command -v node >/dev/null 2>&1; then
  exec node "$(dirname "$0")/stop.mjs"
fi
owner=0
active=0
valid_status=0
closed=0
while IFS= read -r line; do
  if [[ $line == '  "session_id": "'"$CLAUDE_CODE_SESSION_ID"'",' ]]; then owner=1; fi
  if [[ $line == '  "status": "active",' ]]; then active=1; fi
  if [[ $line =~ ^[[:space:]]*\"status\":[[:space:]]*\"(active|blocked|needs_user|complete)\",$ ]]; then valid_status=1; fi
  if [[ $line == '}' ]]; then closed=1; fi
done < "$state"
if (( !valid_status || !closed )); then
  echo "marp-slide: unable to verify run state" >&2
  exit 0
fi
(( owner && active )) || exit 0
echo "marp-slide run is active and has not been finalized" >&2
exit 2
