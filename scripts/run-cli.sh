#!/usr/bin/env bash
# Compatibility launcher only. Lifecycle business rules live in marp-slide.mjs.
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PLUGIN_ROOT=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
WORKSPACE=$(pwd)
FORWARDED_ARGS=()
EXPECT_ROOT=0
for ARG in "$@"; do
  if [ "$EXPECT_ROOT" -eq 1 ]; then
    WORKSPACE=$(CDPATH= cd -- "$ARG" && pwd)
    EXPECT_ROOT=0
  elif [ "$ARG" = "--root" ]; then
    EXPECT_ROOT=1
  else
    FORWARDED_ARGS+=("$ARG")
  fi
done
if [ "$EXPECT_ROOT" -eq 1 ]; then
  echo "Option --root requires a value" >&2
  exit 1
fi

if [[ ${1:-} == render || ${1:-} == chart ]]; then
  docker_args=()
  while IFS= read -r arg; do docker_args+=("$arg"); done < "$SCRIPT_DIR/render.args"
  cd "$WORKSPACE"
  MSYS_NO_PATHCONV=1 exec docker "${docker_args[@]}" marp-slide-renderer "${FORWARDED_ARGS[@]}"
fi

# Skip runtime startup for an unscoped manual gate.
if [ "${1:-}" = "gate" ]; then
  if [ ! -f "$WORKSPACE/.slide-work/run-state.json" ]; then
    exit 0
  fi
fi

if command -v node >/dev/null 2>&1; then
  exec node "$SCRIPT_DIR/marp-slide.mjs" "$@"
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "marp-slide requires either Node.js or Docker with the marp-slide-renderer image" >&2
  exit 1
fi

WORKSPACE_MODE=rw
if [ "${1:-}" = "gate" ]; then
  WORKSPACE_MODE=ro
fi

if command -v cygpath >/dev/null; then
  PLUGIN_ROOT=$(cygpath -m "$PLUGIN_ROOT")
  WORKSPACE=$(cygpath -m "$WORKSPACE")
fi
template_args=()
if [[ ${1:-} == apply-template && -d "$HOME/.marp-slide/templates" ]]; then
  library="$HOME/.marp-slide/templates"
  if command -v cygpath >/dev/null; then library=$(cygpath -m "$library"); fi
  template_args=(-e HOME=/templates-home -v "$library:/templates-home/.marp-slide/templates:ro")
fi
MSYS_NO_PATHCONV=1 exec docker run --rm "${template_args[@]}" --network none --read-only --cap-drop ALL --security-opt no-new-privileges \
  -e CLAUDE_CODE_SESSION_ID -e CODEX_THREAD_ID --entrypoint node \
  -v "$PLUGIN_ROOT:/plugin:ro" \
  -v "$WORKSPACE:/workspace:$WORKSPACE_MODE" \
  --tmpfs /tmp:rw,nosuid,nodev,noexec,size=64m \
  -w /workspace \
  marp-slide-renderer \
  /plugin/scripts/marp-slide.mjs "${FORWARDED_ARGS[@]}" --root /workspace
