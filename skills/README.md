# BestBlogs Skills

用 BestBlogs Skills，在常用的 AI 助手里找文章、读早报、做笔记。

支持 Claude Code、Codex、Cursor 等能读取 `SKILL.md` 的客户端。[BestBlogs](https://bestblogs.dev) 帮你发现值得读的文章、播客和视频，读见（兴趣阅读平台）把你关心的话题持续整理成专栏。想持续跟进一个主题，可以[了解读见专栏](https://dujian.net/about)。

每个 skill 都是一份 `SKILL.md` 文件，描述触发词、原语清单、动作示例与错误处理。内部实现统一 shell out 到 `bestblogs` CLI（见 `../bestblogs-cli/`）并消费其 `--json` 输出。

## 包含的 Skills

| Skill | 触发场景 | 原语数 |
|---|---|---|
| [`bestblogs-profile`](skills/bestblogs-profile/SKILL.md) | 冷启动 / 查看画像 | 2 |
| [`bestblogs-discover`](skills/bestblogs-discover/SKILL.md) | 今日 / 个性化 / 关注流 / 热趋 / 搜索 / 周刊 | 7 |
| [`bestblogs-read`](skills/bestblogs-read/SKILL.md) | 深读一条内容（meta + markdown + read 回传） | 1（编排级） |
| [`bestblogs-capture`](skills/bestblogs-capture/SKILL.md) | 收藏 / 划线 / 笔记 / 历史 | 12 |
| [`bestblogs-explain`](skills/bestblogs-explain/SKILL.md) | 画像 / 来源贡献 / 评分 | 3 |
| [`bestblogs-brief`](skills/bestblogs-brief/SKILL.md) | 查看早报，区分「BestBlogs AI 早报」与「我的早报」 | 3 |
| [`bestblogs-topic`](skills/bestblogs-topic/SKILL.md) | 查看主题解读、筛选主题 | 5 |
| [`bestblogs-trending`](skills/bestblogs-trending/SKILL.md) | 今日 / 本周 / 本月热门内容 | 5 |

合计 **38 个稳定原语**。

## 前置

先全局安装 CLI：

```bash
npm install -g @bestblogs/cli
bestblogs auth login
```

## 安装到 Claude Code 和 Codex

```bash
./install.sh
```

脚本默认会把 `skills/bestblogs-*` 软链到：

- `~/.claude/skills/`（Claude Code）
- `~/.codex/skills/`（Codex）

Codex 已有的内置 skills（`~/.codex/skills/.system`）和 gstack skills（`~/.codex/skills/gstack`）不会被移动或覆盖。重启对应 agent 后即可按 description 主动触发。

只安装到 Codex：

```bash
./install.sh --client codex
```

只安装到 Claude Code：

```bash
./install.sh --client claude
```

也可以手动 clone + 指定 skill dir：

```bash
git clone https://github.com/ginobefun/BestBlogs.git
ln -s $(pwd)/BestBlogs/skills/bestblogs-* ~/.codex/skills/
```

或者使用 npm 安装器：

```bash
npx @bestblogs/skills install --client codex
npx @bestblogs/skills install --client claude
npx @bestblogs/skills list
```

## 给其他 agent 生态用

skills 不依赖 MCP。任何能 shell out 到 CLI 的 agent（OpenClaw、Cursor 的 custom tool、自研 agent）都可直接用：

```
TOOL_SCHEMA:
  name: bestblogs_discover_today
  invocation: bestblogs discover today --limit 20 --json
  output_schema: see ../bestblogs-cli/src/api/types.ts CandidateExplainSchema
```

## 约定

所有 SKILL.md 遵循同一结构：

1. Frontmatter：`name` + `description`（包含丰富触发关键词）
2. 何时使用
3. 原语清单（与 CLI 一一对应）
4. 前置检查
5. 动作示例（所有示例都带 `--json`）
6. 错误处理
7. 组合建议（指向其他 skill）

## 解释字段（跨 skill 共享契约）

`discover today / following` 以及 brief 类返回的每条候选都带：

| 字段 | 含义 |
|---|---|
| `candidateSource` | `my_brief` / `public_brief` / `for_you` / `following` / `public_brief_fallback` |
| `selectionReason` | 一句话自然语言，≤50 字 |
| `fallbackApplied` | 是否降级回退 |
| `personalized` | 是否个性化 |

Agent 展示候选时应尊重这些字段——既是 UX 的透明度，也是 Skill 层与后端 v2.0.7 的稳定契约。

## Release

tag 形式 `skills-vX.Y.Z`。版本与 CLI major 对齐但可独立发布。

## License

MIT
