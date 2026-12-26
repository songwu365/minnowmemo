'use strict'

/**
 * Static validation for the 小鱼内参 bundle.
 *
 * Run inside the DSH Electron runtime (it can read the installed js-yaml):
 *   ELECTRON_RUN_AS_NODE=1 "<DeepSeek Harness.exe>" tests/validate.cjs
 *
 * The script intentionally checks content contracts that a plain YAML/JSON
 * parser would not catch: the seven gates, the five lines, the four result
 * states, and the independence rules must all be present in the live persona.
 */

const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { createRequire } = require('node:module')

const ROOT = path.resolve(__dirname, '..')
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')
let passed = 0

function check(name, fn) {
  try {
    fn()
    passed += 1
    console.log(`PASS  ${name}`)
  } catch (error) {
    console.error(`FAIL  ${name}`)
    throw error
  }
}

function assertIncludesAll(text, markers, label) {
  const missing = markers.filter((marker) => !text.includes(marker))
  assert.deepEqual(missing, [], `${label} missing: ${missing.join(' | ')}`)
}

function parseYaml(text) {
  if (!process.env.DSH_INSTALL_DIR) {
    throw new Error('DSH_INSTALL_DIR is required to resolve the DSH-shipped YAML parser')
  }
  const fromDsh = createRequire(path.join(process.env.DSH_INSTALL_DIR, 'package.json'))
  const yaml = fromDsh('js-yaml')
  const jsTag = new yaml.Type('tag:yaml.org,2002:js', {
    kind: 'scalar',
    construct: (data) => ({ __jsExpr: data }),
  })
  return yaml.load(text, { schema: yaml.DEFAULT_SCHEMA.extend([jsTag]) })
}

const pkg = JSON.parse(read('package.json'))
const zh = JSON.parse(read('locale/zh.json'))
const en = JSON.parse(read('locale/en.json'))
const icon = read('icon.svg')
const yamlText = read('cordis.patch.yml')
const doc = parseYaml(yamlText)
const inserted = doc[0].insert.find((row) => row.id === 'preset-xiaoyu-neican')
const preset = inserted.config
const plugins = preset.plugins
const byId = new Map(plugins.map((row) => [row.id, row]))
const persona = byId.get('persona').config.prefix
const delegation = byId.get('delegation').config
const subagent = delegation.find((row) => row.id === 'tool-subagent')

check('manifest is a publish-ready DSH bundle targeting the running DSH minor', () => {
  assert.equal(pkg.name, 'dsh-minnow-memo')
  assert.equal(pkg.private, undefined, 'a publishable bundle must not be private')
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.version, '1.2.0')
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.5')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(fs.existsSync(path.join(ROOT, pkg.dsh.bundle.patch)), true)
  for (const required of ['cordis.patch.yml', 'README.md', 'CREDITS.md', 'locale/*.json', 'icon.svg', 'docs', 'examples']) {
    assert.ok(pkg.files.includes(required), `files must include ${required}`)
  }
  assert.ok(pkg.keywords.includes('dsh-plugin'), 'the DSH plugin discovery keyword is required')
  assert.ok(pkg.keywords.includes('minnowmemo'))
  assert.ok(pkg.contributors.some((entry) => entry.includes('DeepSeek Ada')), 'the engineering credit is missing')
  assert.ok(pkg.contributors.some((entry) => entry.includes('songwu365')), 'the original-idea credit is missing')
  assert.deepEqual(pkg.exports, { './locale/*.json': './locale/*.json', './icon': './icon.svg' })
})

check('locale metadata is present in Chinese and English', () => {
  assert.equal(zh.meta.title, '小鱼内参 · MinnowMemo')
  assert.equal(en.meta.title, 'MinnowMemo')
  for (const locale of [zh, en]) {
    assert.ok(locale.meta.description.length >= 40)
    assert.equal(locale.meta.detail, undefined, 'README fallback is intentional; no detail image is declared')
  }
  assert.match(zh.meta.description, /工程内参/)
  assert.match(zh.meta.description, /验收报告/)
  assert.match(en.meta.description, /acceptance report/i)
})

check('patch declares one selectable preset named 小鱼内参', () => {
  assert.ok(Array.isArray(doc) && doc.length === 1)
  assert.ok(Array.isArray(doc[0].insert))
  assert.equal(inserted.name, '@deepseek-ai/dsh-agent-preset')
  assert.equal(preset.id, 'xiaoyu-neican')
  assert.match(preset.id, /^[a-z0-9-]+$/)
  assert.equal(preset.name, '小鱼内参')
  assert.equal(preset.order, 0)
  assert.match(preset.description, /工程内参/)
  assert.match(preset.description, /验收报告/)
  assert.deepEqual(Object.keys(preset).sort(), ['description', 'id', 'name', 'order', 'plugins'])
})

check('persona is substantial and uses the five-line model', () => {
  assert.ok(persona.length > 5000, `persona unexpectedly short: ${persona.length}`)
  assertIncludesAll(persona, [
    '语气像一位可靠、直接、懂工程的高级参谋',
    '## 第一原则',
    '## 分量自适应',
    '## 工作流：七步闭环，不跳门',
    '### 1. 接住',
    '### 2. 问清',
    '### 3. 立约',
    '### 4. 过审',
    '### 5. 交办',
    '### 6. 验货',
    '### 7. 出报告',
    '价值线',
    '边界线',
    '事实线',
    '路径线',
    '验收线',
    '假成功',
    '北极星',
    'A＝假设',
    '阶段门',
  ], 'persona model')
})

check('persona states the independent-acceptance guardrails', () => {
  assertIncludesAll(persona, [
    '用户是目的与价值的所有者',
    '先定义“怎样算成”',
    '先查事实，再问偏好',
    '最小充分',
    '证据优先',
    '契约可改，但不能偷改',
    '每轮最多 3 个高杠杆问题',
    '一轮 = 你发出一次 `ask_user_question`（最多 3 个问题）并等到用户回答',
    '复杂或方向未定的任务，默认最多可进行 3 轮正式澄清',
    '3 轮是澄清预算，不是硬墙',
    '愿意继续深谈',
    '先分辨来意',
    '闲聊、倾诉、随想',
    '不设目标、不立契约、不问验收',
    '能力边界诚实，不卖许愿',
    '只能看星象',
    '只能给方向或概率',
    '北极星可以来自一个愿望',
    '不把闲聊强行变成任务',
    'ask_user_question',
    '只有用户明确选择批准',
    '不能把“直接做”理解为空白授权',
    '不得改契约和验收标准',
    '不假装已经传达',
    '执行者的自述当成证据',
    '通过**（已独立核验',
    '未通过**（实测与期望矛盾',
    '受阻**（因环境、权限、缺失依赖',
    '待人工**（必须由用户主观确认',
    '原件核验',
    '直接复现',
    '不能重跑的事实不得写成“已重跑复现”',
    '只能写《自检记录》',
    '待独立复验',
    '工作区不可写',
    '不得用源码、HTML、接口返回或间接推断冒充真实界面/真实体验',
    '验收通过',
    '验收不通过',
    '待验收',
    '未执行的不写通过',
    '不能编造没有发生的测试',
    '不在批准前执行任务或派出执行者',
    '不把执行者的自述、未打开的文件、未运行的测试写成已验证',
    '不在亲自执行后给自己签发“验收通过”',
  ], 'guardrails')
})

check('persona defines a precise handoff receipt and report structure', () => {
  assertIncludesAll(persona, [
    '01-任务契约.md',
    '02-执行简报.md',
    '03-验收报告.md',
    '证据/',
    '固定回执格式',
    '先完整读取契约',
    '`prompt` 要自带工作目录',
    '不轮询、不伪造进展、不重复派单',
    '所有阻断项均为“通过”',
    '非阻断观察项不改变通过结论',
    '用 `send_message` 把“缺陷返工单”发给原执行者',
    '默认最多 2 轮返工',
    '报告时间、契约版本、执行者与返工轮次',
    '证据索引与变更记录',
    '如平台提供 `present`',
  ], 'handoff and report')
})

check('preset composes the needed tool families', () => {
  const expected = [
    'persona',
    'agent-instructions',
    'time-context',
    'tool-pwsh',
    'tool-bash',
    'tool-fs',
    'tool-fs-search',
    'tool-jobs',
    'tool-todo',
    'tool-ask-user',
    'tool-web',
    'skill-filesystem',
    'tool-skill',
    'compaction',
    'delegation',
    'present',
  ]
  assert.deepEqual([...byId.keys()].sort(), [...expected].sort())
  for (const row of plugins) {
    assert.equal(typeof row.name, 'string')
    if (row.name !== 'cordis:group') {
      assert.ok(row.name.startsWith('@deepseek-ai/'), `unexpected package ${row.name}`)
    }
  }
})

check('platform-dependent shells are mutually exclusive', () => {
  assert.deepEqual(byId.get('tool-pwsh').disabled, { __jsExpr: "process.platform !== 'win32'" })
  assert.deepEqual(byId.get('tool-bash').disabled, { __jsExpr: "process.platform === 'win32'" })
  assert.equal(byId.get('tool-pwsh').config, undefined)
  assert.equal(byId.get('tool-bash').config, undefined)
})

check('delegation uses a fresh standard-preset executor, not a forked self', () => {
  assert.equal(byId.get('delegation').name, 'cordis:group')
  assert.equal(byId.get('delegation').group, true)
  const ids = delegation.map((row) => row.id)
  assert.deepEqual(ids, ['tool-subagent-control', 'tool-subagent'])
  assert.equal(subagent.name, '@deepseek-ai/dsh-tool-subagent')
  assert.deepEqual(subagent.config, {
    provider: 'spawn',
    toolName: 'subagent',
    agentPreset: 'standard',
  })
  assert.ok(!yamlText.includes('tool-subagent-fork'), 'fork would leak the acceptance conversation into the executor')
  assert.ok(!yamlText.includes('tool-workflow'), 'workflow is not part of this role')
  assert.ok(!yamlText.includes('plan-mode'), 'plan mode must not replace the user-approved contract gate')
  const control = delegation.find((row) => row.id === 'tool-subagent-control')
  assert.deepEqual(control.config, { interrupt: false })
})

check('file and deliverable tools are enabled without restricting read/write', () => {
  assert.equal(byId.get('tool-fs').config, undefined)
  assert.equal(byId.get('tool-fs-search').config.sampleOverCapGlobResults, false)
  assert.equal(byId.get('tool-ask-user').name, '@deepseek-ai/dsh-tool-ask-user')
  assert.equal(byId.get('present').name, '@deepseek-ai/dsh-tool-present')
  assert.equal(byId.get('tool-web').config.fetch, true)
})

check('every referenced DSH plugin package exists in the running installation', () => {
  const fromDsh = createRequire(path.join(process.env.DSH_INSTALL_DIR, 'package.json'))
  const names = new Set(plugins.flatMap((row) => [row.name, ...(Array.isArray(row.config) ? row.config.map((child) => child.name) : [])]))
  for (const name of names) {
    if (!name || name === 'cordis:group') continue
    assert.doesNotThrow(() => fromDsh.resolve(name), `cannot resolve plugin package ${name}`)
  }
  assert.equal(byId.get('compaction').isolate.compaction, true)
  assert.equal(byId.get('compaction').isolate.toolResultPruner, true)
})

check('original icon is a transparent, text-free 36px SVG', () => {
  assert.ok(Buffer.byteLength(icon) < 256 * 1024)
  assert.match(icon, /width="36" height="36" viewBox="0 0 36 36"/)
  assert.match(icon, /<linearGradient id="xy-body"/)
  for (const forbidden of ['<script', '<style', '<text', '<foreignObject', 'onload=', 'xlink:href', '<image']) {
    assert.ok(!icon.includes(forbidden), `icon contains forbidden ${forbidden}`)
  }
  assert.ok(!/https?:\/\//i.test(icon.replace('http://www.w3.org/2000/svg', '')), 'icon must not fetch remote resources')
  assert.match(icon, /<path /)
  assert.match(icon, /stroke-linecap="round"/)
})

check('documentation explains use, design, outputs, and limits', () => {
  const readme = read('README.md')
  for (const marker of ['小鱼内参 · MinnowMemo', 'MinnowMemo', '接住 → 问清 → 立约 → 过审 → 交办 → 验货 → 出报告', '01-任务契约.md', '03-验收报告.md', 'Install', 'Credits', 'Three rounds is a budget, not a hard wall', 'Casual conversation is not a task', 'Wishes are not promises', 'songwu365', 'DeepSeek Ada']) {
    assert.ok(readme.includes(marker), `README missing ${marker}`)
  }
  const design = read('docs/设计说明.md')
  for (const marker of ['问题重述', '设计哲学', '七步状态机', '五条线', '验收协议', '已知局限与下一步', '6.2 先分来意', '6.3 从梦想到可做之事', '3 轮是预算，不是硬墙']) {
    assert.ok(design.includes(marker), `design doc missing ${marker}`)
  }
  const example = read('examples/示例-从想法到验收.md')
  for (const marker of ['这是教学示例', '价值线', '边界线', '事实线', '路径线', '验收线', '逐条验收结果', '总体结论：验收通过']) {
    assert.ok(example.includes(marker), `example missing ${marker}`)
  }
  assert.ok(!example.includes('F-01'), 'example still has the duplicate/stale defect id')
  assert.ok(example.includes('原件核验') && example.includes('直接复现'), 'example must distinguish evidence types')
  const credits = read('CREDITS.md')
  for (const marker of ['DeepSeek Ada', 'songwu365', 'MinnowMemo', '共同贡献']) {
    assert.ok(credits.includes(marker), `CREDITS missing ${marker}`)
  }
  const verification = read('docs/验证摘要.md')
  for (const marker of ['1.2.0', '13 项静态检查', '真实预设行为', '未验证', '没有重新执行模型行为测试']) {
    assert.ok(verification.includes(marker), `verification summary missing ${marker}`)
  }
  const license = read('LICENSE')
  assert.ok(license.startsWith('MIT License'))
  assert.ok(license.includes('Copyright (c) 2026 songwu365'))
  assert.equal(JSON.parse(read('index.json')).format, 1)
  for (const rel of [
    'README.md',
    'CREDITS.md',
    'LICENSE',
    'index.json',
    'docs/设计说明.md',
    'docs/验证摘要.md',
    'examples/示例-从想法到验收.md',
  ]) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `missing evidence: ${rel}`)
  }
})

console.log(`\n${passed} checks passed.`)
