---
name: bestblogs-brief
description: Use this skill when the user asks about today's daily brief, morning digest, or BestBlogs highlights. Triggers include "今天早报 / 今日早报 / BestBlogs AI 早报 / 读见早报 / 我的早报 / BestBlogs 早报 / 今天有啥好文 / 今日精选 / 给我看早报", "today's brief", "today's digest", "BestBlogs morning brief", "today's highlights on BestBlogs", "what's in today's brief". Invokes the `bestblogs` CLI.
---

# bestblogs-brief — 查看早报

## 何时使用

- 用户想读今天的《BestBlogs AI 早报》或自己的「我的早报」。
- 用户想了解今天有哪些值得读的精选文章。
- 用户需要最新一期公开早报摘要。

## 原语

| 原语 | CLI | 说明 |
|---|---|---|
| `bestblogs.brief.today` | `bestblogs brief today --json` | 查询今日早报，可能回退到公开版|
| `bestblogs.brief.today.en` | `bestblogs brief today --locale en --json` | 回退到公开版时请求英文，核对实际语言 |
| `bestblogs.brief.latest` | `bestblogs brief latest --json` | 最新公开早报，按实际日期展示 |

## 核心动作：今日早报

```bash
bestblogs brief today --json
```

返回：

```json
{
  "success": true,
  "data": {
    "brief": {
      "briefDate": "2026-05-01",
      "podcastTitle": "AI 工具爆发，开发效率革命……",
      "editorIntro": "今天早报重点关注 AI 工具链……",
      "contentItems": [
        {
          "resourceId": "RAW_xxx",
          "title": "Claude 4 Benchmark 分析",
          "sourceName": "Anthropic Blog",
          "featured": true,
          "matchReason": "AI 基础模型精选",
          "contentType": "ARTICLE"
        }
      ]
    }
  }
}
```

**展示建议**：
- 用 `podcastTitle` 作为早报主题句（若有）。
- `editorIntro` 是编辑导语，直接呈现给用户。
- `contentItems` 按 `featured=true` 优先展示；`matchReason` 说明推荐理由。
- 先写日期和实际版本。用户明确要公开版时，用 `latest` 取最新公开早报，核对是否为所需日期。公开版叫「BestBlogs AI 早报」（BestBlogs Daily），确认是个人版才叫「我的早报」（My Brief）。保留返回的选文理由和来源信息，不补写个性化依据。
- `today` 会尝试取个人版，失败后可能返回公开版。仅凭会员身份、命令名或一条推荐理由无法区分版本。返回信息不足时用「今日早报」，按实际日期和语言说明，不承诺个性化。
- 用户想看个人版却只取到公开版时，说明「这次取到的是公开版《BestBlogs AI 早报》。」取到往期要写清日期，不能把它叫作「今日早报」。只在用户想订阅公开版时给出[在读见订阅《BestBlogs AI 早报》](https://dujian.net/columns/ai-daily-brief)的入口，不能说已订阅。

## 英文早报

```bash
bestblogs brief today --locale en --json
```

## 获取最新早报（日期不确定时兜底）

```bash
bestblogs brief latest --json
```

## 错误处理

- `404 / NOT_FOUND` → 暂时取不到当日早报，可改用 `latest` 命令。
- `401 / UNAUTHORIZED` → 鉴权失败，改用 `latest`（公共版无需鉴权）。
- `429 / RATE_LIMITED` → 稍后重试；日频率通常不触发，除非 Agent 高频循环。

## 组合建议

- 找到感兴趣条目后，链式调用 `bestblogs-read` skill 做深读：`bestblogs read <resourceId> --json`
- 想保存摘要/笔记？链式调用 `bestblogs-capture` skill
- 想知道 "早报里为什么有这篇"？用 `bestblogs-explain` skill 解释推荐逻辑
- 想要周维度视角？用 `bestblogs-trending` skill（`--period week`）
