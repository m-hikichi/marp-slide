#!/usr/bin/env bash
# 見本デッキ(design/pattern-gallery.md)を固定レンダラーで描き、機械検査が全項目 pass かを確かめる。
# components.css・テーマ・見本・絵を直したら実行する。Docker が要る。  usage: scripts/check-gallery.sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
D="$ROOT/skills/slide-authoring/design"
W=$(mktemp -d)
trap 'rm -rf "$W"' EXIT
mkdir -p "$W/slides/assets" "$W/.slide-work"
cp "$D/pattern-gallery.md" "$W/slides/presentation.md"
cp -R "$D/icons" "$D/diagrams" "$W/slides/assets/"
cat "$D/neutral.css" "$D/components.css" > "$W/slides/theme.css"
cp "$ROOT/skills/slide-authoring/templates/request-template.yaml" "$W/.slide-work/request.yaml"
cat > "$W/check.mjs" <<'JS'
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const { renderDeck } = await import('/app/dist/rendering.js');
const pages = readFileSync('slides/presentation.md', 'utf8').replace(/\r\n/g, '\n').split('\n---\n');
const used = new Map();
pages.forEach((page, index) => {
  for (const [, file] of page.matchAll(/(assets\/[\w./-]+\.(?:svg|png))/g)) used.set(file, [...(used.get(file) ?? []), Math.max(index, 1)]);
});
const assets = [...used].sort().map(([file, on], i) => {
  const path = `slides/${file}`, icon = file.includes('/icons/');
  return { id: `A-${String(i + 1).padStart(3, '0')}`, path, pages: [...new Set(on)], type: icon ? 'icon' : file.includes('/diagrams/') ? 'diagram' : 'logo',
    source: { kind: 'user', path, url: null }, license: null, alt: icon ? '' : 'gallery asset', decorative: icon, crop: null, generator: null,
    sha256: createHash('sha256').update(readFileSync(path)).digest('hex') };
});
writeFileSync('.slide-work/asset-manifest.json', JSON.stringify({ schema_version: 1, generated_at: new Date().toISOString(), assets }));
const { machine_qa: qa } = await renderDeck('/workspace', { source: 'slides/presentation.md', theme: 'slides/theme.css', formats: ['png'], output_dir: '.slide-work', image_scale: 1 });
const failed = Object.entries(qa.checks).filter(([, check]) => check.status !== 'pass');
for (const [name, check] of failed) console.error(name, JSON.stringify(check).slice(0, 600));
console.log(`${pages.length - 1} pages, ${failed.length} failing checks`);
process.exit(failed.length ? 1 : 0);
JS
mount_dir=$W
if command -v cygpath >/dev/null; then
  mount_dir=$(cygpath -m "$W")
  export MSYS_NO_PATHCONV=1
fi
docker run --rm --network none --entrypoint node --tmpfs /tmp:rw,size=1g --tmpfs /dev/shm:rw,size=512m \
  -e WORKSPACE_DIR=/workspace -v "$mount_dir:/workspace" -w /workspace "${MARP_IMAGE:-marp-mcp-server}" /workspace/check.mjs
