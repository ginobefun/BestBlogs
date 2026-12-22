/**
 * intake 命令：setup（冷启动）+ show（查看画像）。
 *
 * setup 关注推荐来源并完成 onboarding；兴趣画像由阅读行为更新。
 */

import { Command } from 'commander'
import { interests, me, onboarding } from '../api/endpoints.js'
import { resolveJsonMode, renderKeyValue, writeJson } from '../render/output.js'
import { exitCodeFor, printError } from '../render/errors.js'

export function registerIntakeCommands(parent: Command): void {
  const group = parent.command('intake').description('冷启动：关注推荐源')

  group.command('setup')
    .description('完成 onboarding（关注推荐源 → 完成）')
    .option('--source-limit <n>', '关注推荐源数量', '10')
    .option('--json', 'JSON 输出')
    .action(async (opts: {
      sourceLimit?: string
      json?: boolean
    }) => {
      const asJson = resolveJsonMode(opts)
      try {
        const sourceLimit = Number(opts.sourceLimit ?? 10)
        if (!Number.isInteger(sourceLimit) || sourceLimit < 1 || sourceLimit > 100) {
          throw new Error('--source-limit 必须是 1–100 的整数')
        }

        const recs = await onboarding.recommendedSources({ limit: sourceLimit })
        const sourceIds = extractSourceIds(recs)
        if (sourceIds.length > 0) {
          await onboarding.follow(sourceIds)
        }
        await onboarding.complete()

        const payload = {
          onboardingCompleted: true,
          followedSources: sourceIds.length,
        }
        if (asJson) return writeJson(payload)
        renderKeyValue('Intake 完成', [
          ['已关注源', `${sourceIds.length} 个`],
          ['下一步', '运行 `bestblogs discover today` 查看今日推荐'],
        ])
      } catch (err) {
        if (asJson) process.stderr.write(JSON.stringify({ success: false, error: { message: (err as Error).message } }) + '\n')
        else printError(err, false)
        process.exit(exitCodeFor(err))
      }
    })

  group.command('unfollow')
    .description('批量取消关注订阅源（幂等：未订阅的源不报错）')
    .requiredOption('--source-ids <ids>', '逗号分隔的 sourceId 列表')
    .option('--json', 'JSON 输出')
    .action(async (opts: { sourceIds: string; json?: boolean }) => {
      const asJson = resolveJsonMode(opts)
      try {
        const sourceIds = opts.sourceIds.split(',').map((s) => s.trim()).filter(Boolean)
        if (sourceIds.length === 0) throw new Error('--source-ids 不能为空')
        const result = await onboarding.unfollow(sourceIds)
        if (asJson) return writeJson(result)
        const r = result as any
        renderKeyValue('取消关注结果', [
          ['请求数量', String(r?.data?.requestedCount ?? sourceIds.length)],
          ['成功取消', String(r?.data?.successCount ?? '-')],
          ['未订阅跳过', String(r?.data?.notSubscribedCount ?? '-')],
          ['失败数量', String(r?.data?.failedCount ?? '-')],
        ])
      } catch (err) {
        if (asJson) process.stderr.write(JSON.stringify({ success: false, error: { message: (err as Error).message } }) + '\n')
        else printError(err, false)
        process.exit(exitCodeFor(err))
      }
    })

  group.command('show')
    .description('查看当前画像与 onboarding 状态')
    .option('--json', 'JSON 输出')
    .action(async (opts: { json?: boolean }) => {
      const asJson = resolveJsonMode(opts)
      try {
        const profile = await me.profile()
        if (!profile) {
          throw new Error('无法获取用户信息，请检查 API Key 是否有效（运行 `bestblogs auth status`）')
        }

        const [interestData, status] = await Promise.all([
          interests.getMine().catch((e: unknown) => { void e; return null }),
          onboarding.status().catch((e: unknown) => { void e; return null }),
        ])

        const payload = { profile, interests: interestData, onboarding: status }
        if (asJson) return writeJson(payload)

        const summary = (interestData as any) ?? {}
        const onboardingStatus = (status as any) ?? {}
        renderKeyValue('Intake · 当前画像', [
          ['登录用户', getDeep<string>(profile, ['displayName', 'email', 'userId']) ?? '-'],
          ['Onboarding 完成', String(onboardingStatus.onboardingCompleted ?? (profile as any).onboardingCompleted ?? '-')],
          ['隐式兴趣数', String((summary.implicitInterests ?? []).length)],
          ['语言偏好', formatLanguagePreference(summary.languagePreference)],
          ['活跃主题', (summary.recentActiveTopics ?? []).slice(0, 5).join(', ') || '-'],
        ])
      } catch (err) {
        if (asJson) process.stderr.write(JSON.stringify({ success: false, error: { message: (err as Error).message } }) + '\n')
        else printError(err, false)
        process.exit(exitCodeFor(err))
      }
    })
}

function extractSourceIds(raw: unknown): string[] {
  if (!raw) return []
  const list = Array.isArray(raw) ? raw : ((raw as any)?.dataList ?? (raw as any)?.sources ?? [])
  if (!Array.isArray(list)) return []
  return list
    .map((s: unknown) => {
      if (typeof s === 'string') return s
      if (typeof s === 'object' && s) return (s as any).id ?? (s as any).sourceId ?? null
      return null
    })
    .filter(Boolean) as string[]
}

function formatLanguagePreference(pref: string | undefined): string {
  const map: Record<string, string> = {
    en_first: '英文优先',
    zh_first: '中文优先',
    both: '中英文均可',
  }
  return pref ? (map[pref] ?? pref) : '-'
}

function getDeep<T>(obj: unknown, keys: string[]): T | undefined {
  if (!obj || typeof obj !== 'object') return undefined
  for (const k of keys) {
    const v = (obj as any)[k]
    if (v !== undefined && v !== null && v !== '') return v as T
  }
  return undefined
}
