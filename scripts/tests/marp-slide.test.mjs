import assert from 'node:assert/strict';
import { execFile, spawnSync } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  LifecycleError,
  buildFingerprint,
  countSlides,
  extractMarkdownAssetReferences,
  extractPresenterNotes,
  fileFingerprint,
  finalizeRun,
  gateRun,
  initializeRun,
  resumeRun,
  lintDeck,
  parseSimpleYaml,
  pngDimensions,
  prepareReview,
  sha256Buffer,
  sha256File,
  transitionRun,
  validateCurrentReview,
} from '../lib/core.mjs';

const execFileAsync = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.resolve(HERE, '..', 'marp-slide.mjs');
const FIXTURES = path.resolve(HERE, '..', 'fixtures');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

test('Markdown image discovery includes explicit resources and ignores fenced examples', () => {
  const markdown = `![inline](assets/inline.svg)\n![full][chart]\n![collapsed][]\n![shortcut]\n<img src="assets/html.svg">\n<style>.hero { background: url('assets/style.svg'); }</style>\n<!-- _backgroundImage: url('assets/background.svg') -->\n\n[chart]: <assets/chart.svg> "Chart"\n[collapsed]: assets/collapsed.svg\n[shortcut]: assets/shortcut.svg\n\n\`![inline example](assets/not-inline.svg)\`\n\`\`\`markdown\n![example](assets/not-a-runtime-asset.svg)\n<!-- _backgroundImage: url('assets/not-a-background.svg') -->\n\`\`\`\n`;
  assert.deepEqual(extractMarkdownAssetReferences(markdown), [
    'assets/inline.svg',
    'assets/chart.svg',
    'assets/collapsed.svg',
    'assets/shortcut.svg',
    'assets/html.svg',
    'assets/style.svg',
    'assets/background.svg',
  ]);
});

async function writeJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
}

function requestYaml(overrides = {}) {
  const request = {
    topic: '信頼性改善',
    audience: '経営会議',
    audience_knowledge: '概要を理解',
    presentation_context: '意思決定',
    presentation_type: 'proposal',
    goal: '次期施策を承認する',
    target_slide_count: 2,
    slide_count_mode: 'exact',
    delivery_mode: 'hybrid',
    duration_minutes: 10,
    desired_tone: '明快',
    audience_decision_criteria: '費用対効果',
    output_formats: ['pdf', 'png', 'notes'],
    must_include: ['現状', '提案'],
    source_materials: ['source.csv'],
    evidence_policy: 'cite-or-label-assumption',
    design_reference: null,
    brand_constraints: null,
    available_assets: ['slides/assets/chart.svg'],
    language: 'ja-JP',
    author: 'Test Author',
    approval_mode: 'single-checkpoint',
    image_policy: 'hybrid',
    brand_strictness: 'guided',
    accessibility_target: 'standard',
    ...overrides,
  };
  const scalar = (value) => {
    if (value === null) return '';
    if (typeof value === 'boolean' || typeof value === 'number') return String(value);
    return String(value);
  };
  return Object.entries(request)
    .map(([key, value]) => {
      if (Array.isArray(value)) return value.length ? `${key}:\n${value.map((item) => `  - ${item}`).join('\n')}` : `${key}: []`;
      return `${key}: ${scalar(value)}`;
    })
    .join('\n') + '\n';
}

function markdown(asset = 'assets/chart.svg') {
  return `---
marp: true
theme: test-theme
lang: ja-JP
title: 長い日本語タイトル with English terminology that remains readable
description: テスト用資料
author: Test Author
---

# 障害の半分は同じ経路で発生する

![障害経路の比較](${asset})

<!-- 比較期間と母数を口頭で補足する。 -->

---

# 監視統合で復旧時間を短縮できる
`;
}

function themeCss() {
  return `/* @theme test-theme */
@import 'default';
section { color: #111; background: #fff; }
`;
}

function deckPlan() {
  return {
    schema_version: 2,
    terminology: [],
    interaction_seconds: 60,
    deck_thesis: '監視統合で復旧時間を短縮する',
    success_criteria: ['意思決定者が施策を判断できる'],
    visual_direction: {
      concept: 'signal over noise',
      palette: ['#ffffff', '#153e75'],
      type: 'BIZ UDPGothic',
      spacing: 'generous',
      image_treatment: 'contained diagrams',
      motif: 'signal line',
      density: 'balanced',
    },
    ghost_deck_status: 'pass',
    integrated_approval: {
      mode: 'autonomous',
      options: ['.slide-work/design-a.png', '.slide-work/design-b.png', '.slide-work/design-c.png'],
      recommended: '.slide-work/design-a.png',
      selected: '.slide-work/design-a.png',
      approved_at: new Date().toISOString(),
      rationale: '経営会議で結論と根拠を最短で対応付けられるため',
    },
    slides: [
      {
        number: 1,
        role: 'evidence',
        action_title: '障害の半分は同じ経路で発生する',
        estimated_seconds: 60, prerequisite_terms: [], comprehension_question: '何を判断するか', appendix: false,
        narrative_goal: '集中箇所を示す',
        evidence_ids: ['E-001'],
        visual_kind: 'chart',
        visual_brief: '障害経路の偏りを読み取らせる',
        layout: 'assertion-chart',
        density: 'balanced',
        citation: ['source.csv'],
        alt: '障害経路の比較',
        speaker_notes: '比較期間を説明する',
      },
      {
        number: 2,
        role: 'closing',
        action_title: '監視統合で復旧時間を短縮できる',
        estimated_seconds: 60, prerequisite_terms: [], comprehension_question: '何を判断するか', appendix: false,
        narrative_goal: '次の行動を示す',
        evidence_ids: [],
        visual_kind: 'closing',
        visual_brief: '判断事項を一文で残す',
        layout: 'closing',
        density: 'sparse',
        citation: [],
        alt: '',
        speaker_notes: '判断を確認する',
      },
    ],
  };
}

async function createWorkspace({
  renderIteration = 2,
  improvements = null,
  withContactSheet = true,
  requestOverrides = {},
  notesContent = 'Slide 1 notes\nSlide 2 notes\n',
} = {}) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'marp-slide-test-'));
  await mkdir(path.join(root, 'slides', 'assets'), { recursive: true });
  await mkdir(path.join(root, '.slide-work', 'rendered-pages'), { recursive: true });
  await writeFile(path.join(root, 'slides', 'presentation.md'), markdown());
  await writeFile(path.join(root, 'slides', 'theme.css'), themeCss());
  await writeFile(path.join(root, 'slides', 'assets', 'chart.svg'), '<svg xmlns="http://www.w3.org/2000/svg"><title>比較</title><rect width="10" height="10"/></svg>');
  await writeFile(path.join(root, 'slides', 'assets', 'chart.vl.json'), '{"mark":"bar"}\n');
  await writeFile(path.join(root, 'source.csv'), 'name,value\nA,1\n');
  await writeFile(path.join(root, '.slide-work', 'request.yaml'), requestYaml(requestOverrides));
  await writeFile(path.join(root, '.slide-work', 'storyboard.md'), '# Storyboard\n\n障害の集中から監視統合の判断へ進む。\n');
  await writeJson(path.join(root, '.slide-work', 'deck-plan.json'), deckPlan());

  const chartHash = await sha256File(path.join(root, 'slides', 'assets', 'chart.svg'));
  await writeJson(path.join(root, '.slide-work', 'asset-manifest.json'), {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    assets: [
      {
        id: 'chart',
        path: 'slides/assets/chart.svg',
        pages: [1],
        type: 'chart',
        source: { kind: 'data', path: 'source.csv', url: null },
        license: null,
        alt: '障害経路の比較',
        decorative: false,
        crop: null,
        generator: { kind: 'vega-lite', spec_path: 'slides/assets/chart.vl.json', model: null, prompt_sha256: null },
        sha256: chartHash,
      },
    ],
  });
  const { state } = await initializeRun({ root });

  for (let page = 1; page <= 2; page += 1) {
    await writeFile(path.join(root, '.slide-work', 'rendered-pages', `page-${String(page).padStart(3, '0')}.png`), PNG);
  }
  await writeFile(path.join(root, '.slide-work', 'presentation.pdf'), 'PDF fixture');
  await writeFile(path.join(root, '.slide-work', 'presentation-notes.txt'), notesContent);
  if (withContactSheet) await writeFile(path.join(root, '.slide-work', 'contact-sheet.png'), PNG);

  const context = await buildFingerprint({ root });
  const byKind = (kind) => context.files.filter((file) => file.kind === kind).map(({ path: filePath, sha256 }) => ({ path: filePath, sha256 }));
  const pageHash = sha256Buffer(PNG);
  const renderManifest = {
    run_id: state.run_id,
    schema_version: 1,
    generated_at: new Date().toISOString(),
    artifact_fingerprint: context.fingerprint,
    render_iteration: renderIteration,
    improvements: improvements ?? (renderIteration >= 2 ? [{ iteration: 2, description: '図表の結論注釈と余白を改善', slides: [1] }] : []),
    slide_count: 2,
    source: byKind('source')[0],
    request: byKind('request')[0],
    theme: byKind('theme')[0],
    assets: byKind('asset'),
    formats: ['pdf', 'png', 'notes'],
    outputs: [
      { format: 'pdf', path: '.slide-work/presentation.pdf', sha256: await sha256File(path.join(root, '.slide-work', 'presentation.pdf')) },
      { format: 'notes', path: '.slide-work/presentation-notes.txt', sha256: await sha256File(path.join(root, '.slide-work', 'presentation-notes.txt')) },
    ],
    page_images: [1, 2].map((slide) => ({
      slide,
      path: `.slide-work/rendered-pages/page-${String(slide).padStart(3, '0')}.png`,
      sha256: pageHash,
      width: 1,
      height: 1,
    })),
    contact_sheet: withContactSheet
      ? { path: '.slide-work/contact-sheet.png', sha256: pageHash, width: 1, height: 1 }
      : null,
    environment: {
      marp_cli: '4.4.0',
      marp_core: '4.3.0',
      chromium: 'test',
      node: process.version,
      platform: process.platform,
      fonts: [{ name: 'Noto Sans CJK JP', url: 'apt:fonts-noto-cjk', sha256: 'a'.repeat(64) }],
    },
  };
  await writeJson(path.join(root, '.slide-work', 'render-manifest.json'), renderManifest);
  return { root, context, renderManifest };
}

function check(status = 'pass', evidence = '確認済み') {
  return { status, evidence };
}

function score(value = 4) {
  return { score: value, reason: '実用水準' };
}

async function writePassReview(root, overrides = {}, realQa = false) {
  const context = await buildFingerprint({ root });
  const render = JSON.parse(await readFile(path.join(root, '.slide-work', 'render-manifest.json'), 'utf8'));
  const review = {
    rubric_version: 4,
    run_id: render.run_id,
    status: 'pass',
    reviewed_at: new Date().toISOString(),
    artifact_fingerprint: context.fingerprint,
    review_attempt: 1,
    render_iteration: render.render_iteration,
    missing_required: [],
    questions_for_user: [],
    issues: [],
    strengths: ['結論が明確'],
    machine_qa: {
      status: 'pass',
      checks: {
        asset_integrity: check(),
        overflow: check(),
        clipping: check(),
        slide_count: check(),
        minimum_text_size: check(),
        contrast: check(),
        alt_text: check(),
        manifest_integrity: check(),
      },
    },
    content_review: {
      status: 'pass',
      hard_gates: {
        audience_goal_fit: check(),
        must_include_coverage: check(),
        evidence_integrity: check(),
        story_coherence: check(),
        audience_comprehension: check(),
        language_and_pacing: check(),
      },
      scores: { story_audience_fit: score(), evidence_content_quality: score() },
    },
    visual_review: {
      status: 'pass',
      contact_sheet: render.contact_sheet?.path ?? null,
      checked_page_count: render.slide_count,
      page_images: render.page_images.map((page) => page.path),
      hard_gates: { rendered_readability: check(), visual_semantics: check(), accessibility: check() },
      scores: { visual_hierarchy_semantics: score(), cohesion_polish: score() },
      page_findings: [],
      manual_resolutions: [],
    },
    audience_review: {
      status: 'pass', method: 'fresh-context-image-review', page_images: render.page_images.map(page => page.path),
      deck_takeaway: '監視統合を判断する', next_step: '施策を承認',
      observations: render.page_images.map(page => ({slide: page.slide, takeaway: '施策の判断', evidence_seen: '比較図', unclear: [], first_impression: 'clear'})),
    },
    ...overrides,
  };
  const rawKeys = ['missing_assets','overflow_and_clipping','page_count','minimum_text_size','contrast','informative_image_alt','manifest_integrity'];
  if (!realQa) await writeJson(path.join(root, '.slide-work/machine-qa.json'), {schema_version: 2, run_id: render.run_id, render_iteration: render.render_iteration, artifact_fingerprint: context.fingerprint, status: 'pass', manual_checks: [], checks: Object.fromEntries(rawKeys.map(key => [key, {status: 'pass'}]))});
  for (const name of ['audience','content','visual']) await writeJson(path.join(root, `.slide-work/${name}-review.json`), {...review[`${name}_review`], run_id: review.run_id, artifact_fingerprint: context.fingerprint, review_attempt: review.review_attempt, render_iteration: review.render_iteration});
  await writeJson(path.join(root, '.slide-work', 'review.json'), review);
  return review;
}

async function cleanup(root) {
  await rm(root, { recursive: true, force: true });
}

test('pacing rejects over-budget main slides but excludes appendix', async () => {
  const {root} = await createWorkspace({requestOverrides: {duration_minutes: 2}});
  try {
    assert.match((await lintDeck({root})).failures.join('\n'), /planned duration/);
    const file = path.join(root, '.slide-work/deck-plan.json');
    const plan = JSON.parse(await readFile(file, 'utf8'));
    plan.slides[1].appendix = true;
    await writeJson(file, plan);
    assert.equal((await lintDeck({root})).ok, true);
  } finally { await cleanup(root); }
});

test('lint rejects an asset manifest that breaks its schema', async () => {
  const {root} = await createWorkspace();
  try {
    const file = path.join(root, '.slide-work/asset-manifest.json');
    const manifest = JSON.parse(await readFile(file, 'utf8'));
    manifest.assets[0].generator = 'spec.vl.json';
    await writeJson(file, manifest);
    const result = await lintDeck({ root });
    assert.equal(result.ok, false);
    assert.match(result.failures.join('\n'), /asset manifest/);
  } finally {
    await cleanup(root);
  }
});

test('completion rejects omitted manual checks, forged raw QA and stale independent review', async () => {
  const {root} = await createWorkspace();
  try {
    await writePassReview(root);
    const qaFile = path.join(root, '.slide-work/machine-qa.json');
    const qa = JSON.parse(await readFile(qaFile, 'utf8'));
    qa.manual_checks = [{id: 'manual-1', slide: 1, selector: 'p', kind: 'contrast', reason: 'gradient'}];
    await writeJson(qaFile, qa);
    await assert.rejects(() => validateCurrentReview({root}), /manual resolutions/);
    await writePassReview(root);
    const changed = JSON.parse(await readFile(qaFile, 'utf8'));
    changed.checks.contrast.status = 'fail';
    await writeJson(qaFile, changed);
    await assert.rejects(() => validateCurrentReview({root}), /status mismatch/);
    await writePassReview(root);
    const audienceFile = path.join(root, '.slide-work/audience-review.json');
    const audience = JSON.parse(await readFile(audienceFile, 'utf8'));
    audience.artifact_fingerprint = '0'.repeat(64);
    await writeJson(audienceFile, audience);
    await assert.rejects(() => validateCurrentReview({root}), /independent review is stale/);
    await writePassReview(root);
    await assert.doesNotReject(() => validateCurrentReview({root}));
  } finally { await cleanup(root); }
});

test('CRLF and LF decks produce the same slide count and ignore separators inside fences', async () => {
  const fixture = JSON.parse(await readFile(path.join(FIXTURES, 'crlf-deck.fixture.json'), 'utf8'));
  assert.equal(countSlides(fixture.content), 2);
  assert.equal(countSlides(fixture.content.replaceAll('\r\n', '\n')), 2);
});

test('simple YAML parser supports request arrays and rejects duplicate keys and tabs', () => {
  assert.deepEqual(parseSimpleYaml('a: 1\nb:\n  - x\n  - y\n'), { a: 1, b: ['x', 'y'] });
  assert.throws(() => parseSimpleYaml('a: 1\na: 2\n'), /repeats key/);
  assert.throws(() => parseSimpleYaml('a:\t1\n'), /spaces, not tabs/);
});

test('presenter note discovery ignores Marpit directives and keeps real notes', () => {
  assert.deepEqual(
    extractPresenterNotes('<!-- _class: cover -->\n<!--\n説明用の補足です。\n-->\n'),
    ['説明用の補足です。'],
  );
});

test('lint is CRLF-safe, accepts long mixed-language titles, and rejects external or missing assets', async () => {
  const { root } = await createWorkspace();
  try {
    const source = path.join(root, 'slides', 'presentation.md');
    await writeFile(source, (await readFile(source, 'utf8')).replaceAll('\n', '\r\n'));
    const valid = await lintDeck({ root, target: '2', slideCountMode: 'exact' });
    assert.equal(valid.ok, true, valid.failures.join('\n'));
    await writeFile(source, markdown().replace('<!-- 比較期間と母数を口頭で補足する。 -->', ''));
    const missingNotes = await lintDeck({ root });
    assert.equal(missingNotes.ok, false);
    assert.match(missingNotes.failures.join('\n'), /presenter notes are required/);
    await writeFile(source, markdown().replace('marp: true', 'marp: true\nheadingDivider: 2'));
    const implicitSlides = await lintDeck({ root });
    assert.equal(implicitSlides.ok, false);
    assert.match(implicitSlides.failures.join('\n'), /headingDivider is disabled/);
    await writeFile(source, markdown('https://example.com/chart.svg'));
    const external = await lintDeck({ root });
    assert.equal(external.ok, false);
    assert.match(external.failures.join('\n'), /remote, data, or file URL/);
    await writeFile(source, markdown('assets/missing.svg'));
    const missing = await lintDeck({ root });
    assert.equal(missing.ok, false);
    assert.match(missing.failures.join('\n'), /does not exist/);
  } finally {
    await cleanup(root);
  }
});

test('read-ahead decks may preserve an empty notes artifact', async () => {
  const { root } = await createWorkspace({
    requestOverrides: { delivery_mode: 'read-ahead' },
    notesContent: '',
  });
  try {
    await writePassReview(root);
    const validated = await validateCurrentReview({ root }, { syncState: false });
    assert.equal(validated.review.review.status, 'pass');
  } finally {
    await cleanup(root);
  }
});

test('fingerprint covers request, source, theme, asset manifest, local asset, data, and generator spec', async () => {
  const { root } = await createWorkspace();
  try {
    const first = await fileFingerprint({ root });
    assert.deepEqual(first.files.map((file) => file.kind), ['asset', 'asset', 'asset', 'asset_manifest', 'request', 'source', 'theme']);
    const mutations = [
      ['.slide-work/request.yaml', '\n# request changed\n'],
      ['slides/presentation.md', '\n<!-- source changed -->\n'],
      ['slides/theme.css', '\n/* theme changed */\n'],
      ['source.csv', 'B,2\n'],
      ['slides/assets/chart.vl.json', '\n'],
    ];
    let previous = first.fingerprint;
    for (const [relative, addition] of mutations) {
      const file = path.join(root, relative);
      await writeFile(file, `${await readFile(file, 'utf8')}${addition}`);
      const current = await fileFingerprint({ root });
      assert.notEqual(current.fingerprint, previous, `${relative} should invalidate fingerprint`);
      previous = current.fingerprint;
    }
    await writeFile(path.join(root, 'slides', 'assets', 'chart.svg'), '<svg/>');
    await assert.rejects(() => fileFingerprint({ root }), /asset manifest semantic validation failed/);
  } finally {
    await cleanup(root);
  }
});

test('asset provenance requires licensed web sources and reproducible data/generated assets', async () => {
  const { root } = await createWorkspace();
  try {
    const file = path.join(root, '.slide-work', 'asset-manifest.json');
    const manifest = JSON.parse(await readFile(file, 'utf8'));
    manifest.assets[0].source = { kind: 'web', path: null, url: null };
    manifest.assets[0].license = null;
    manifest.assets[0].generator = null;
    await writeJson(file, manifest);
    await assert.rejects(() => fileFingerprint({ root }), /url.*string|license.*string/);

    manifest.assets[0].source = { kind: 'generated', path: null, url: null };
    manifest.assets[0].generator = { kind: 'image-generation', spec_path: null, model: null, prompt_sha256: null };
    await writeJson(file, manifest);
    await assert.rejects(() => fileFingerprint({ root }), /model.*string|prompt_sha256.*string/);
  } finally {
    await cleanup(root);
  }
});

test('path traversal, SVG active content, and invalid PNG files are rejected', async () => {
  const { root } = await createWorkspace();
  try {
    await writeFile(path.join(root, 'slides', 'presentation.md'), markdown('../outside.svg'));
    await assert.rejects(() => fileFingerprint({ root }), /traverses outside/);
    await writeFile(path.join(root, 'slides', 'presentation.md'), markdown());
    await writeFile(path.join(root, 'slides', 'assets', 'chart.svg'), '<svg><script>alert(1)</script></svg>');
    const assetManifest = JSON.parse(await readFile(path.join(root, '.slide-work', 'asset-manifest.json'), 'utf8'));
    assetManifest.assets[0].sha256 = await sha256File(path.join(root, 'slides', 'assets', 'chart.svg'));
    await writeJson(path.join(root, '.slide-work', 'asset-manifest.json'), assetManifest);
    await assert.rejects(() => fileFingerprint({ root }), /SVG assets may not contain/);
    assert.throws(() => pngDimensions(Buffer.alloc(32)), /PNG signature/);
  } finally {
    await cleanup(root);
  }
});

test('prepare-review emits rubric v4 fingerprint and increments only valid v4 attempts', async () => {
  const { root } = await createWorkspace();
  try {
    const first = await prepareReview({ root });
    assert.equal(first.rubric_version, 4);
    assert.equal(first.review_attempt, 1);
    await writePassReview(root);
    const second = await prepareReview({ root });
    assert.equal(second.review_attempt, 2);
    const legacy = JSON.parse(await readFile(path.join(root, '.slide-work', 'review.json'), 'utf8'));
    legacy.rubric_version = 2;
    await writeJson(path.join(root, '.slide-work', 'review.json'), legacy);
    const reset = await prepareReview({ root });
    assert.equal(reset.review_attempt, 1);
  } finally {
    await cleanup(root);
  }
});

test('strict rubric v4 rejects unknown keys, fake page evidence, low scores, and major findings', async () => {
  const { root } = await createWorkspace();
  try {
    const review = await writePassReview(root);
    const valid = await validateCurrentReview({ root }, { syncState: false });
    assert.equal(valid.review.review.status, 'pass');

    review.unexpected = true;
    await writeJson(path.join(root, '.slide-work', 'review.json'), review);
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /does not satisfy review/);
    delete review.unexpected;
    review.visual_review.page_images = ['.slide-work/rendered-pages/fake.png'];
    await writeJson(path.join(root, '.slide-work', 'review.json'), review);
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /must exactly match/);
    review.visual_review.page_images = ['.slide-work/rendered-pages/page-001.png', '.slide-work/rendered-pages/page-002.png'];
    review.content_review.scores.story_audience_fit.score = 3;
    await writeJson(path.join(root, '.slide-work', 'review.json'), review);
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /scores must be at least 4/);
    review.content_review.scores.story_audience_fit.score = 4;
    review.visual_review.page_findings.push({ slide: 1, severity: 'major', finding: '図が読めない' });
    await writeJson(path.join(root, '.slide-work', 'review.json'), review);
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /major visual finding/);
  } finally {
    await cleanup(root);
  }
});

test('render validation rejects missing/extra/wrong-hash PNGs and source-overwriting outputs', async () => {
  const { root, renderManifest } = await createWorkspace();
  try {
    await writePassReview(root);
    await writeFile(path.join(root, '.slide-work', 'rendered-pages', 'page-999.png'), PNG);
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /does not exactly match manifest/);
    await rm(path.join(root, '.slide-work', 'rendered-pages', 'page-999.png'));
    renderManifest.page_images[0].sha256 = '0'.repeat(64);
    await writeJson(path.join(root, '.slide-work', 'render-manifest.json'), renderManifest);
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /hash mismatch/);
    renderManifest.page_images[0].sha256 = sha256Buffer(PNG);
    renderManifest.page_images.pop();
    await writeJson(path.join(root, '.slide-work', 'render-manifest.json'), renderManifest);
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /page_images count/);
    renderManifest.page_images.push({
      slide: 2,
      path: '.slide-work/rendered-pages/page-002.png',
      sha256: sha256Buffer(PNG),
      width: 1,
      height: 1,
    });
    renderManifest.outputs[0] = { format: 'pdf', path: 'slides/presentation.md', sha256: await sha256File(path.join(root, 'slides', 'presentation.md')) };
    await writeJson(path.join(root, '.slide-work', 'render-manifest.json'), renderManifest);
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /must use \.pdf|overwrites an input file/);
  } finally {
    await cleanup(root);
  }
});

test('invalid JSON, path traversal in manifests, and corrupt run markers fail closed', async () => {
  const { root, renderManifest } = await createWorkspace();
  try {
    await writePassReview(root);
    await writeFile(path.join(root, '.slide-work', 'review.json'), '{ invalid json');
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /not valid JSON/);
    await writePassReview(root);
    renderManifest.outputs[0].path = '../outside.pdf';
    await writeJson(path.join(root, '.slide-work', 'render-manifest.json'), renderManifest);
    await assert.rejects(() => validateCurrentReview({ root }, { syncState: false }), /does not satisfy render-manifest/);
    await writeFile(path.join(root, '.slide-work', 'run-state.json'), '{ bad marker');
    await assert.rejects(
      () => gateRun({ root }),
      (error) => error instanceof LifecycleError && error.exitCode === 2 && /run marker is invalid/.test(error.message),
    );
  } finally {
    await cleanup(root);
  }
});

test('finalize requires a second render, improvement record, contact sheet, and exact pass review', async () => {
  const first = await createWorkspace({ renderIteration: 1, improvements: [] });
  try {
    await writePassReview(first.root);
    await assert.rejects(() => finalizeRun({ root: first.root }), /first render cannot be finalized/);
  } finally {
    await cleanup(first.root);
  }

  const noImprovement = await createWorkspace({ renderIteration: 2, improvements: [] });
  try {
    await writePassReview(noImprovement.root);
    await assert.rejects(() => finalizeRun({ root: noImprovement.root }), /improvement must be recorded/);
  } finally {
    await cleanup(noImprovement.root);
  }

  const noContact = await createWorkspace({ withContactSheet: false });
  try {
    await writePassReview(noContact.root);
    await assert.rejects(() => finalizeRun({ root: noContact.root }), /contact_sheet.*object/);
  } finally {
    await cleanup(noContact.root);
  }
});

test('state machine scopes gate, allows needs_user/blocked, and stale complete blocks', async () => {
  const empty = await mkdtemp(path.join(os.tmpdir(), 'marp-slide-empty-'));
  try {
    assert.equal((await gateRun({ root: empty })).scoped, false);
  } finally {
    await cleanup(empty);
  }

  const { root } = await createWorkspace();
  try {
    await assert.rejects(
      () => gateRun({ root }),
      (error) => error instanceof LifecycleError && error.exitCode === 2,
    );
    await transitionRun({ root, status: 'needs_user', message: 'デザイン案の選択待ち' });
    assert.equal((await gateRun({ root })).status, 'needs_user');
    await transitionRun({ root, status: 'active' });
    await assert.rejects(() => gateRun({ root }), (error) => error instanceof LifecycleError && error.exitCode === 2);
    await transitionRun({ root, status: 'blocked', message: '外部レンダラーの復旧待ち' });
    assert.equal((await gateRun({ root })).status, 'blocked');
    await transitionRun({ root, status: 'active' });
    await assert.rejects(() => transitionRun({ root, status: 'needs_user' }), /requires --message/);
    const review = await writePassReview(root, {
      status: 'needs_user',
      questions_for_user: ['ブランド色を確認してください'],
      machine_qa: { status: 'not_run', checks: Object.fromEntries(['asset_integrity', 'overflow', 'clipping', 'slide_count', 'minimum_text_size', 'contrast', 'alt_text', 'manifest_integrity'].map((key) => [key, check('not_run', '')])) },
    });
    await validateCurrentReview({ root });
    const needsUser = await gateRun({ root });
    assert.equal(needsUser.status, 'needs_user');
    assert.equal(needsUser.completed, false);

    const blockedReview = await writePassReview(root, {
      status: 'blocked',
      questions_for_user: ['レンダラー復旧後に再実行してください'],
      machine_qa: {
        status: 'blocked',
        checks: Object.fromEntries(['asset_integrity', 'overflow', 'clipping', 'slide_count', 'minimum_text_size', 'contrast', 'alt_text', 'manifest_integrity'].map((key) => [key, check('not_run', '')])),
      },
    });
    await validateCurrentReview({ root });
    const blocked = await gateRun({ root });
    assert.equal(blocked.status, 'blocked');
    assert.equal(blocked.completed, false);

    await writePassReview(root);
    await finalizeRun({ root });
    assert.equal((await gateRun({ root })).completed, true);
    await assert.rejects(() => transitionRun({ root, status: 'active' }), /complete run is immutable/);
    await writeFile(path.join(root, 'slides', 'presentation.md'), `${await readFile(path.join(root, 'slides', 'presentation.md'), 'utf8')}\n<!-- stale -->\n`);
    await assert.rejects(
      () => gateRun({ root }),
      (error) => error instanceof LifecycleError && error.exitCode === 2 && /no longer valid/.test(error.message),
    );
    assert.equal(review.rubric_version, 4);
    assert.equal(blockedReview.rubric_version, 4);
  } finally {
    await cleanup(root);
  }
});

test('CLI exits 0 for unrelated work and 1 for invalid options', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'marp-slide-cli-'));
  try {
    const success = await execFileAsync(process.execPath, [CLI, 'gate', '--root', root]);
    assert.equal(JSON.parse(success.stdout).scoped, false);
    await execFileAsync(process.execPath, [CLI, 'init', '--root', root]);
    const waiting = await execFileAsync(process.execPath, [
      CLI,
      'set-status',
      '--root',
      root,
      '--status',
      'needs_user',
      '--message',
      '統合デザイン確認待ち',
    ]);
    assert.equal(JSON.parse(waiting.stdout).state.status, 'needs_user');
    assert.equal(JSON.parse((await execFileAsync(process.execPath, [CLI, 'gate', '--root', root])).stdout).blocked, false);
    await assert.rejects(
      () => execFileAsync(process.execPath, [CLI, 'lint', '--unknown', 'x', '--root', root]),
      (error) => error.code === 1 && /Unknown option/.test(error.stderr),
    );
  } finally {
    await cleanup(root);
  }
});

test('Stop only blocks an active run owned by this conversation, without Docker', async t => {
  const cwd = await mkdtemp(path.join(os.tmpdir(), 'marp-stop-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const bash = process.platform === 'win32' ? path.join(process.env.ProgramFiles, 'Git/bin/bash.exe') : '/bin/bash';
  const scripts = path.dirname(CLI);
  function check(session_id, expected) {
    const env = { ...process.env, CLAUDE_CODE_SESSION_ID: session_id };
    for (const [bin, file, vars] of [[bash, 'stop.sh', env], [bash, 'stop.sh', {...env, PATH: ''}], [process.execPath, 'stop.mjs', env]]) {
      const result = spawnSync(bin, [path.join(scripts, file)], { cwd, env: vars, encoding: 'utf8' });
      assert.ifError(result.error);
      assert.equal(result.status, expected, file + result.stderr);
    }
  }
  check('owner', 0);
  await execFileAsync(process.execPath, [CLI, 'init'], {
    cwd, env: { ...process.env, CLAUDE_CODE_SESSION_ID: '', CODEX_THREAD_ID: 'owner' },
  });
  check('other', 0);
  check('owner', 2);
  for (const status of ['blocked', 'needs_user']) {
    await transitionRun({ root: cwd, sessionId: 'owner', status, message: 'waiting' });
    check('owner', 0);
  }
  await writeFile(path.join(cwd, '.slide-work/run-state.json'), '{broken');
  check('other', 0);
  for (const [bin, file] of [[bash, 'stop.sh'], [process.execPath, 'stop.mjs']]) {
    const result = spawnSync(bin, [path.join(scripts, file)], {
      cwd, env: { ...process.env, CLAUDE_CODE_SESSION_ID: 'owner' },
      encoding: 'utf8',
    });
    assert.equal(result.status, 0);
    assert.match(result.stderr, /unable to verify run state/);
  }
  await rm(path.join(cwd, '.slide-work/run-state.json'));
  await initializeRun({ root: cwd });
  check('owner', 0);
});

test('finalize requires all requested formats and current QA and run IDs', async t => {
  const {root} = await createWorkspace({requestOverrides: {output_formats: ['pdf','pptx']}});
  t.after(() => cleanup(root));
  await writePassReview(root);
  await assert.rejects(finalizeRun({root}), /missing requested format: pptx/);
  const file = path.join(root, '.slide-work/machine-qa.json');
  const qa = JSON.parse(await readFile(file, 'utf8'));
  await writeJson(file, {...qa, render_iteration: qa.render_iteration - 1});
  await assert.rejects(validateCurrentReview({root}), /different run or iteration/);
  await initializeRun({root, force: true});
  await assert.rejects(prepareReview({root}), /different run/);
});

test('only the owner may mutate a run and completed reviews stay read-only', async t => {
  const {root} = await createWorkspace();
  t.after(() => cleanup(root));
  await writePassReview(root);
  const owner = {root, sessionId: 'first'};
  const other = {root, sessionId: 'second'};
  await resumeRun(owner);
  await assert.rejects(transitionRun({...other, status: 'active'}), /another session/);
  await assert.rejects(initializeRun({...other, force: true}), /another session/);
  await assert.rejects(validateCurrentReview(other), /another session/);
  await assert.rejects(finalizeRun(other), /another session/);
  await resumeRun(other);
  await assert.rejects(finalizeRun(owner), /another session/);
  const {state} = await finalizeRun(other);
  assert.deepEqual((await validateCurrentReview(other)).state, state);
  const stop = path.join(path.dirname(CLI), 'stop.mjs');
  const result = await execFileAsync(process.execPath, [stop], {
    cwd: root, env: { ...process.env, CLAUDE_CODE_SESSION_ID: other.sessionId },
  });
  assert.equal(result.stdout + result.stderr, '');
  assert.equal((await gateRun({root})).completed, true);
  await assert.rejects(resumeRun(owner), /immutable/);
});

test('personal templates support Japanese names, isolated assets and safe switching', async t => {
  const home = await mkdtemp(path.join(os.tmpdir(), 'marp-home-'));
  t.after(() => cleanup(home));
  const cwd = path.join(home, 'project');
  const folder = path.join(home, '.marp-slide/templates/自社 標準');
  await mkdir(cwd);
  await mkdir(folder, {recursive: true});
  const env = {...process.env, HOME: home, USERPROFILE: home};
  const apply = async (...args) => JSON.parse((await execFileAsync(process.execPath, [CLI, 'apply-template', ...args], {cwd, env})).stdout);
  const theme = () => readFile(path.join(cwd, 'slides/theme.css'), 'utf8');
  const selected = ['--template', '自社 標準'];
  await apply();
  const original = await theme();
  await mkdir(path.join(cwd, '.slide-work/.render.lock'));
  await assert.rejects(apply('--force'), /locked/);
  await rm(path.join(cwd, '.slide-work/.render.lock'), {recursive: true});
  assert.match(original, /@theme neutral/);
  const css = '/* @theme custom */\n:root { --n-main: #006633; }';
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>';
  await writeFile(path.join(folder, 'theme.css'), css);
  await assert.rejects(apply(...selected), /already exists/);
  const simple = await apply(...selected, '--force');
  assert.equal(simple.guide, null);
  assert.equal(simple.logo, null);
  assert.equal(await theme(), original + '\n:root { --n-main: #006633; }');
  await writeFile(path.join(folder, 'logo.svg'), svg);
  await writeFile(path.join(folder, 'design-guide.md'), '表紙は緑');
  const result = await apply(...selected);
  assert.equal(result.guide, '表紙は緑');
  assert.equal(await readFile(path.join(cwd, result.logo.path), 'utf8'), svg);
  assert.equal(result.logo.sha256, sha256Buffer(Buffer.from(svg)));
  const previous = await theme();
  await assert.rejects(apply('--template', '../other', '--force'), /folder name/);
  await assert.rejects(apply('--template', 'missing', '--force'), /not found/);
  await writeFile(path.join(folder, 'logo.svg'), '<svg><script/></svg>');
  await assert.rejects(apply(...selected, '--force'), /SVG/);
  await writeFile(path.join(folder, 'theme.css'), '@import "other.css";');
  await assert.rejects(apply(...selected, '--force'), /standalone/);
  assert.equal(await theme(), previous);
  await apply('--force');
  assert.equal(await theme(), original);
  await assert.rejects(readFile(path.join(cwd, result.logo.path)), {code: 'ENOENT'});
  await writeFile(path.join(folder, 'theme.css'), css);
  await writeFile(path.join(folder, 'logo.svg'), svg);
  const existing = path.join(cwd, result.logo.path);
  await writeFile(existing, svg);
  const reused = await apply(...selected, '--force');
  assert.equal(reused.logo.managed, false);
  await apply('--force');
  assert.equal(await readFile(existing, 'utf8'), svg);
});

test('combined and independent reviews must belong to the current run', async t => {
  const {root} = await createWorkspace();
  t.after(() => cleanup(root));
  const review = await writePassReview(root);
  assert.equal((await prepareReview({root})).run_id, review.run_id);
  for (const file of ['review', 'visual-review', 'content-review', 'audience-review']) {
    const target = path.join(root, '.slide-work', file + '.json');
    const original = JSON.parse(await readFile(target, 'utf8'));
    await writeJson(target, {...original, run_id: '00000000-0000-0000-0000-000000000000'});
    await assert.rejects(finalizeRun({root}), /different run|independent review is stale/);
    await writeJson(target, original);
  }
});

test('template resume, real HTML and PNG assets, visual evidence and finalization', {skip: !process.env.MARP_DOCKER_TEST}, async t => {
  const {root} = await createWorkspace();
  t.after(() => cleanup(root));
  const work = path.join(root, '.slide-work');
  const folder = path.join(root, '.marp-slide/templates/Green');
  await mkdir(folder, {recursive: true});
  await writeFile(path.join(folder, 'theme.css'), 'section {background: #ddffdd}');
  await writeFile(path.join(folder, 'design-guide.md'), 'Green background');
  await writeFile(path.join(folder, 'logo.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#cc0000"/></svg>');
  const env = {...process.env, HOME: root, USERPROFILE: root, CLAUDE_CODE_SESSION_ID: 'first'};
  const apply = async (...args) => JSON.parse((await execFileAsync(process.execPath, [CLI, 'apply-template', '--force', ...args], {cwd:root, env})).stdout);
  const dockerArgs = (await readFile(path.join(HERE, '../render.args'), 'utf8')).trim().split(/\r?\n/);
  async function render() {
    const {stdout} = await execFileAsync('docker', [...dockerArgs, 'marp-slide-renderer', 'render', 'pdf', 'html', 'png'], {cwd:root, env: {...process.env, CLAUDE_CODE_SESSION_ID: env.CLAUDE_CODE_SESSION_ID}});
    return JSON.parse(stdout);
  }
  const manifestFile = path.join(work, 'render-manifest.json');
  await rm(manifestFile);
  const source = path.join(root, 'slides/presentation.md');
  await apply();
  await writeFile(source, markdown().replace('theme: test-theme', 'theme: neutral'));
  const first = await render();
  assert.equal(first.manifest.render_iteration, 1);
  const record = await apply('--template', 'Green');
  await rm(folder, {recursive: true});
  const owner = {root, sessionId: 'second'};
  env.CLAUDE_CODE_SESSION_ID = owner.sessionId;
  const resumed = await resumeRun(owner);
  assert.equal(resumed.template.guide, 'Green background');
  assert.equal(resumed.template.logo.path, record.logo.path);
  const assets = path.join(work, 'asset-manifest.json');
  const list = JSON.parse(await readFile(assets, 'utf8'));
  list.assets.push({...list.assets[0], id:'A-002', type:'logo', path:record.logo.path, sha256:record.logo.sha256,
    source:{kind:'user',path:record.logo.path,url:null}, alt:'Logo', generator:null});
  await writeJson(assets, list);
  await writeFile(source, markdown(record.logo.path.slice(7)).replace('theme: test-theme','theme: neutral'));
  first.manifest.improvements = [{iteration:2,description:'Apply green theme and company logo', slides:[1]}];
  await writeJson(manifestFile, first.manifest);
  const second = await render();
  assert.equal(second.machine_qa.status, 'pass');
  assert.notEqual(second.manifest.page_images[0].sha256, first.manifest.page_images[0].sha256);
  const probe = "require('/app/node_modules/sharp')('.slide-work/rendered-pages/page-001.png').removeAlpha().raw().toBuffer().then(b=>{if(b.subarray(0,3).toString('hex')!=='ddffdd'||!b.includes(Buffer.from('cc0000','hex')))throw Error('missing theme or logo')})";
  await execFileAsync('docker', ['run','--rm','--network','none','-v','.:/workspace:ro','--entrypoint','node','marp-slide-renderer','-e',probe], {cwd:root});
  const prepared = await prepareReview(owner);
  const recordPath = path.join(work, 'template.json');
  const savedRecord = await readFile(recordPath, 'utf8');
  await writeJson(recordPath, {...record, guide: 'Different instructions'});
  await assert.rejects(prepareReview(owner), /Saved template changed/);
  await writeFile(recordPath, savedRecord);
  const review = await writePassReview(root, {}, true);
  await assert.rejects(finalizeRun(owner), /visual review must verify/);
  review.visual_review.template_check = {sha256: prepared.template_sha256, status:'pass', evidence:'Page 1: green background and red logo'};
  review.visual_review.manual_resolutions = second.machine_qa.manual_checks.map(({id}) => ({id, status:'pass', evidence:'Fixture check'}));
  await writePassReview(root, review, true);
  assert.equal((await finalizeRun(owner)).state.completed, true);
  assert.equal((await gateRun(owner)).completed, true);
});
