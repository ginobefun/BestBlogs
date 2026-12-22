import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Command } from 'commander'
import { registerIntakeCommands } from '../src/commands/intake.js'
import { onboarding, interests } from '../src/api/endpoints.js'
import { writeJson } from '../src/render/output.js'
vi.mock('../src/api/endpoints.js', () => ({
  interests: { tags: vi.fn(), getMine: vi.fn() }, me: { profile: vi.fn() },
  onboarding: { recommendedSources: vi.fn(), follow: vi.fn(), complete: vi.fn(), status: vi.fn() },
}))
vi.mock('../src/render/output.js', () => ({ resolveJsonMode: () => true, renderKeyValue: vi.fn(), writeJson: vi.fn() }))

describe('intake source onboarding', () => {
  beforeEach(() => vi.clearAllMocks())
  it('follows recommended sources without prompting or claiming interest writes', async () => {
    vi.mocked(onboarding.recommendedSources).mockResolvedValue({ sources: [{ id: 'source-1' }] } as never)
    const cli = new Command().exitOverride()
    registerIntakeCommands(cli)
    await cli.parseAsync(['intake', 'setup', '--source-limit', '5', '--json'], { from: 'user' })
    expect(interests.tags).not.toHaveBeenCalled()
    expect(onboarding.recommendedSources).toHaveBeenCalledWith({ limit: 5 })
    expect(onboarding.follow).toHaveBeenCalledWith(['source-1'])
    expect(onboarding.complete).toHaveBeenCalledOnce()
    expect(writeJson).toHaveBeenCalledWith({ onboardingCompleted: true, followedSources: 1 })
  })
  it('completes with no recommendations without sending an empty follow mutation', async () => {
    vi.mocked(onboarding.recommendedSources).mockResolvedValue([] as never)
    const cli = new Command().exitOverride()
    registerIntakeCommands(cli)
    await cli.parseAsync(['intake', 'setup', '--json'], { from: 'user' })
    expect(onboarding.follow).not.toHaveBeenCalled()
    expect(onboarding.complete).toHaveBeenCalledOnce()
  })
  it('removes unsupported interest and language setup flags', () => {
    const cli = new Command()
    registerIntakeCommands(cli)
    const setup = cli.commands.find(c => c.name() === 'intake')!.commands.find(c => c.name() === 'setup')!
    expect(setup.options.map(o => o.long)).not.toEqual(expect.arrayContaining(['--tags']))
    expect(setup.options.map(o => o.long)).not.toEqual(expect.arrayContaining(['--lang']))
  })
})
