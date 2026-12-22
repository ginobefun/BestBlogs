# flows — 公开同步与外部案例载体

> 更新：2026-10-19  
> 状态：**外部演示 / 公开仓库同步专区**（非内部系统运行唯一权威）

---

## 权威边界与分工说明

BestBlogs 的 Dify 工作流与提示词资产分为两套物理目录，职责严格分立：

| 目录 | 角色 | 适用对象 | 权威性 |
|---|---|---|---|
| **`bestblogs-docs/workflows/`** | **内部系统运行唯一源** | 后端/Worker 生产及预发环境所加载的 Dify YAML、现行 Prompt（`prompts/v2/`）、同步校验脚本 | ⭐️ **内部唯一权威** |
| **`bestblogs-docs/flows/`**（本目录） | **公开开源仓同步载体** | 由 `scripts/sync-to-public.sh`（Stage 4）同步至公开仓库 `BestBlogs/flows/`，供社区参考阅读 | 仅作案例展示，非运行权威 |

---

## 本目录内容

- **`Dify/`**：
  - `BestBlogs.dev 基于 Dify Workflow 的文章智能分析实践.md` 与英文版：早期对外发布的案例实践文章。
  - `ArticleAnalysisFlow.md` / `ArticleFIlterFlow.md` / `ArticleAnalysisResultTranslateFlow.md`：早期工作流讲解文档。
  - `dsl/`：公开导出的 DSL 样本文件。
  - `flowImages/`：流程截图资源。

> [!WARNING]
> 日常开发、调试、新增 Prompt 或修改分析工作流，请**统一在 `bestblogs-docs/workflows/`** 及其子目录中进行。切勿在此目录下维护生产规则。
