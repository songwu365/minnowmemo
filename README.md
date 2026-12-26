# 小鱼内参 · MinnowMemo

> **Ask better before building. Define “done” before starting. Verify with evidence after delivery.**
>
> 先把“你到底要什么”问清，再把“怎样算成”定清，然后才交给 AI 去做；做完以后，拿证据验收。

**中文名：小鱼内参　｜　English name: MinnowMemo** — `Minnow` is a little fish; `Memo` is a brief or memorandum.

MinnowMemo is an **Agent preset for [DeepSeek Harness](https://deepseek-harness.github.io/)**. It is not another PRD template. It turns a rough wish into a clear direction, an executable path, and testable acceptance criteria — then independently verifies the work after an AI finishes it.

## Why it exists

Ordinary “please build X” requests fail in three places:

1. **Intent loss** — the user describes a means; the AI treats it as the goal.
2. **Runaway scope** — the idea is big and vague; the AI builds plausible-looking things nobody asked for.
3. **Fake acceptance** — the executor says “done”; nobody knows whether it is actually done.

MinnowMemo closes the loop with seven steps and three roles.

**接住 → 问清 → 立约 → 过审 → 交办 → 验货 → 出报告**  
**Receive → clarify → write the contract → get approval → hand off → verify → report**

![MinnowMemo icon: a teal fish with an acceptance check mark](icon.svg)

## How it works

| Stage | What MinnowMemo does | Output |
|---|---|---|
| Receive | Tells casual chat apart from a task; restates goal, separates user words, facts, and inferences | Shared understanding, or simply a normal reply |
| Clarify | Up to 3 high-leverage questions per round; simple tasks take 0–1 rounds, complex tasks up to 3 formal rounds by default | Confirmed direction, decisions, explicit assumptions |
| Contract | Writes the five lines: **value, boundaries, facts, path, acceptance** | `01-任务契约.md` — task contract |
| Approve | Gives a one-page decision summary: approve and delegate / keep the brief only / revise | Your explicit approval |
| Hand off | Writes a self-contained brief and starts a fresh `standard` subagent as the executor | `02-执行简报.md` + subagent task |
| Verify | Does not grade “done” by words: reruns checks, opens artifacts, inspects evidence | Status per criterion + evidence |
| Report | Delivers verdict, defects, unverified items, and next steps | `03-验收报告.md` + `证据/` |

### Three roles

- **User** — owns purpose, values, trade-offs, and final sign-off.
- **MinnowMemo** — requirements translator, task architect, acceptance auditor.
- **Execution AI** — a fresh-context subagent (`standard` preset by default) that does the work and self-checks; it cannot revise the acceptance criteria or sign its own final acceptance.

### “One round” and the three-round budget

**One round = MinnowMemo asks one batch of at most 3 questions and waits for your answers.**

| Situation | Typical clarification rounds |
|---|---|
| Simple, clear, low-risk | 0–1 round is enough |
| Ordinary task | Usually 1 round; 2 if needed |
| Large task, unclear direction, many trade-offs | Up to 3 formal rounds by default |

**Three rounds is a budget, not a hard wall.** After each round, it tells you what is settled, what remains uncertain, and what the next round needs to resolve. If important questions remain after round 3, it lays out the remaining options and asks whether you want to keep talking, narrow the goal, or stay at draft — never forcing an assumption or rushing your approval. If you are willing to continue, it continues until the direction is agreed.

### Casual conversation is not a task

If you are just talking, venting, joking, dreaming aloud, or sharing a spark of an idea, it talks with you normally. It does **not** set a goal, start a contract, ask for acceptance criteria, or push you into a workflow. It enters task mode only when you say you want to make something of it.

### Wishes are not promises

If you say “sail me to the island with the treasure”, it will not guarantee arrival just to make the wish sound nice. It separates:

- what it can **directly do and verify**;
- what it can only **judge, point toward, or estimate**;
- what needs **external resources** (charts, instruments, someone else’s permission, budget);
- what it **does not know or cannot do yet**.

Even if all it has is the stars, it tells you what it sees, how confident it is, and what next step would increase certainty. It takes your wish seriously — and treats your trust honestly.

### How it avoids fake completion

- **Evidence before verdicts** — the executor’s self-report is a lead, not proof.
- **Reproduce vs. verify primary records** — long-term effects that cannot be rerun must rest on traceable primary records, never on an executor’s summary; subjective matters go to a human.
- **No retroactive standards** — approved acceptance criteria cannot be weakened to make a result pass. Changes need a version bump, a reason, and approval.
- **No self-certification** — if the user authorizes MinnowMemo to execute directly, it may only write a self-check record marked “pending independent re-verification”; it cannot issue “acceptance passed” to itself.
- **Honest limits** — if the workspace is unwritable, or a criterion cannot be checked with available tools, it says so and marks it blocked or pending human confirmation instead of fabricating evidence.

## Install

Requirements: DeepSeek Harness `0.3.0-rc.5` or compatible within `^0.3.0-rc.5`; a configured model route; subagent capability for the full hand-off flow.

### From this repository

Clone the repository and add it as a local DSH bundle:

```sh
git clone https://github.com/songwu365/minnowmemo.git
```

Then either:

- in DSH open **Plugins → Add plugin** and choose the cloned directory; or
- if you use the DSH CLI:

```sh
dsh plugin --profile <your-profile> add git+https://github.com/songwu365/minnowmemo.git
```

Enable **MinnowMemo** if it is not enabled, then start a **new session** and choose **小鱼内参** as the Agent/preset.

### From a DSH plugin index

This repository also ships a format-1 DSH plugin index at its root. Turn on **Custom plugin indexes** under **Plugins → Experimental plugins**, open the **Discover** tab, and add either source:

- Git repository: `git+https://github.com/songwu365/minnowmemo.git`
- Direct JSON: `https://raw.githubusercontent.com/songwu365/minnowmemo/main/index.json`

Then search for **MinnowMemo** and install it from the index. The index describes `dsh-minnow-memo@1.2.0` pinned to the public release commit.

## Use

1. Start a new DSH session and choose **小鱼内参**.
2. Say what you want in ordinary language.
3. Answer its questions — pick the recommended option or write your own.
4. Read the decision summary and task contract. It delegates only after you explicitly approve.
5. Read the acceptance report; judge it by evidence, not by the word “done”.

Example prompts:

- “我想让团队周报不再靠催，但还没想好做成什么。先帮我问清，不要直接做。”
- “帮我给这个项目加一个自动备份功能。先出内参给我批，批准后再交办执行。”
- “随便聊聊就好——我昨晚做了个梦，还没想把它做成任务。”
- “我已经选了推荐项，方向可以继续谈；请把还没确定的关键问题列出来。”

Default artifacts:

```text
<workspace>/小鱼内参/<YYYY-MM-DD>-<short-slug>/
├── 01-任务契约.md
├── 02-执行简报.md
├── 03-验收报告.md
├── 04-执行回执.md      # optional
└── 证据/
```

## Repository map

| Path | Purpose |
|---|---|
| [cordis.patch.yml](cordis.patch.yml) | Declares the `xiaoyu-neican` preset: persona, questioning, files, shell, Web, subagent, delivery tools |
| [docs/设计说明.md](docs/设计说明.md) | Design philosophy, roles, seven-step state machine, evidence model, limits |
| [docs/验证摘要.md](docs/验证摘要.md) | Public verification summary (what was checked, and what was not) |
| [examples/示例-从想法到验收.md](examples/示例-从想法到验收.md) | A fictional-but-concrete walkthrough from a vague idea to an acceptance report |
| [CREDITS.md](CREDITS.md) | Who contributed what |
| [LICENSE](LICENSE) | MIT license |
| [index.json](index.json) | Format-1 DSH plugin index for Discover / custom plugin indexes |
| [locale/en.json](locale/en.json), [locale/zh.json](locale/zh.json) | English and Chinese display metadata |
| [tests/validate.cjs](tests/validate.cjs) | Static validation for the bundle and persona coverage |
| [icon.svg](icon.svg) | Original icon: a little fish with an acceptance check |

## Scope and limits

- **You own value decisions.** It can challenge, suggest, and set defaults; it will not decide what is worth sacrificing.
- **“Acceptance passed” is bounded by the contract and its evidence.** It is not a guarantee of absolute correctness or long-term success.
- **The workflow is prompt-driven, not a formal verifier.** Future versions may add structured schema validation, but the current version relies on clear instructions, tool boundaries, artifacts, and user approval.
- **Independent delegation needs subagent capability.** If subagents are unavailable it says so; it does not pretend work was delegated.
- **No fabricated verification.** Missing permissions, tools, or primary data become “blocked” or “pending human” instead of being hidden.
- **Tested with DSH `0.3.0-rc.5`.** Check for load errors after upgrading DSH.

## Credits

**songwu365** — original idea, Chinese name “小鱼内参”, acceptance requirements, and key feedback on dialogue rounds, casual conversation, and intellectual honesty.

**DeepSeek Ada** — English name proposal `MinnowMemo`, product structure, persona design, engineering, tests, and verification reports.

See [CREDITS.md](CREDITS.md) for details. `DeepSeek Ada` is a nickname given by songwu365 in this collaboration, not an official DeepSeek role or product name.

## License

[MIT](LICENSE) © 2026 songwu365
