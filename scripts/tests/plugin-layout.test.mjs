import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../../', import.meta.url));
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  }))).flat();
}

test('plugin instructions resolve resource paths from any working directory', async () => {
  const command = await readFile(path.join(root, 'skills/create/SKILL.md'), 'utf8');
  assert.match(command, /\.\.\/slide-authoring\/SKILL\.md/);
  const author = await readFile(path.join(root, 'skills/slide-authoring/SKILL.md'), 'utf8');
  assert.match(author, /\$CLAUDE_PLUGIN_ROOT\/skills\/slide-review\/SKILL\.md/);
  assert.doesNotMatch(author, /`(?:workflow-templates|templates|guidelines|design)\//);
  let checked = 0;
  for (const file of (await walk(root)).filter(file => file.endsWith('.md'))) {
    const content = await readFile(file, 'utf8');
    for (const match of content.matchAll(/\$CLAUDE_PLUGIN_ROOT\/([\w./-]+)/g)) {
      const target = path.resolve(root, match[1]);
      assert.ok(target.startsWith(root), `${file}: resource escapes plugin`);
      await assert.doesNotReject(access(target), `${file}: missing ${match[1]}`);
      checked++;
    }
    for (const match of content.matchAll(/(?<!!)\[[^\]]+\]\(([^)]+)\)/g)) {
      if (match[1].includes('://') || match[1].startsWith('#')) continue;
      const target = path.resolve(path.dirname(file), match[1].split('#')[0]);
      await assert.doesNotReject(access(target), `${file}: broken link ${match[1]}`);
    }
  }
  assert.ok(checked >= 20);
});

test('evaluation catalog points to existing resources', async () => {
  const evals = JSON.parse(await readFile(path.join(root, 'evals/evals.json'), 'utf8'));
  assert.equal(evals.skill_name, 'slide-authoring');
  const resources = evals.evals.flatMap(item => item.files);
  for (const resource of resources) await assert.doesNotReject(access(path.join(root, resource)), resource);
  for (const agent of ['story-architect', 'slide-designer', 'audience-reviewer', 'content-reviewer', 'visual-reviewer']) {
    const role = 'slide-authoring/references/roles/' + agent + '.md';
    const instructions = await readFile(path.join(root, 'skills', role), 'utf8');
    assert.match(instructions, /^# /);
    assert.ok((await readFile(path.join(root, 'skills/delegation.md'), 'utf8')).includes(role));
  }
});

test('pattern gallery only uses component classes and icons that exist', async () => {
  const design = path.join(root, 'skills/slide-authoring/design');
  const gallery = await readFile(path.join(design, 'pattern-gallery.md'), 'utf8');
  const css = await readFile(path.join(design, 'components.css'), 'utf8') + await readFile(path.join(design, 'neutral.css'), 'utf8');
  assert.doesNotMatch(gallery, /\sstyle=|^html:\s*true/m);
  for (const match of gallery.matchAll(/class="([^"]+)"/g)) {
    for (const name of match[1].split(/\s+/)) assert.ok(css.includes(`.${name}`), `no CSS for .${name}`);
  }
  for (const match of gallery.matchAll(/src="assets\/icons\/([^"]+)"/g)) await access(path.join(design, 'icons', match[1]));
});

test('ordinary conversations have no global hooks, agents, commands or MCP registration', async () => {
  for (const file of ['agents', 'commands', 'hooks', '.mcp.json', 'mcp.json']) {
    await assert.rejects(access(path.join(root, file)), { code: 'ENOENT' });
  }
  for (const file of ['plugin.json', '.claude-plugin/plugin.json']) {
    const config = JSON.parse(await readFile(path.join(root, file), 'utf8'));
    assert.doesNotMatch(JSON.stringify(config), /"(hooks|agents|commands|mcpServers)"\s*:/i);
  }
});

test('only explicit creation skills install a Stop check, never the standalone review', async () => {
  const skills = path.join(root, 'skills');
  const entries = (await walk(skills)).filter(file => path.basename(file) === 'SKILL.md');
  assert.deepEqual(entries.map(file => path.basename(path.dirname(file))).sort(), ['create', 'slide-authoring', 'slide-review']);
  for (const file of entries) {
    const dir = path.dirname(file);
    const policy = await readFile(path.join(dir, 'agents/openai.yaml'), 'utf8');
    assert.match(policy, /^policy:\s+allow_implicit_invocation: false$/m);
    const [, header, body] = (await readFile(file, 'utf8')).split(/^---\s*$/m);
    assert.match(header, /^disable-model-invocation: true$/m);
    if (path.basename(dir) === 'slide-review') {
      assert.doesNotMatch(header, /^hooks:/m);
    } else {
      assert.match(header, /^hooks:\s+Stop:\s+- hooks:\s+- type: command\s+command: 'bash "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/stop\.sh"'$/m);
      assert.equal(header.match(/command:/g)?.length, 1);
    }
    if (path.basename(dir) !== 'create') assert.match(body, /\.\.\/delegation\.md/);
    if (path.basename(dir) === 'slide-authoring') assert.match(body, /finalize --root \.[\s\S]+gate --root \./);
  }
  for (const file of ['stop.sh', 'stop.mjs']) {
    const hook = await readFile(path.join(root, 'scripts', file), 'utf8');
    assert.doesNotMatch(hook, /docker|reviewer|SKILL\.md|references\/roles|spawnSync|execFile/);
  }
});
