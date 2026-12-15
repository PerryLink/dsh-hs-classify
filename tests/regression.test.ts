import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'hs-classify.yaml')

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-hs-classify',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadRuleset(await readFile(rulesPath, 'utf8'))
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: component lengths', () => {
  it('reports a chapter that is not 2 digits', async () => {
    const material = {
      rows: [
        { 商品编号: '8541400000', 品名: 'X', 章: '854', 品目: '8541', 子目: '854140' },
      ],
    }
    const report = await run(material, { onlyRules: ['HC-002'] })
    const issues = report.issues.filter((issue) => issue.ruleId === 'HC-002')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.locator.column).toBe('chapter')
  })

  it('accepts the 2/4/6-digit hierarchy', async () => {
    const material = {
      rows: [
        { 商品编号: '8541400000', 品名: 'X', 章: '85', 品目: '8541', 子目: '854140' },
      ],
    }
    const report = await run(material, { onlyRules: ['HC-002'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'HC-002')).toHaveLength(0)
  })
})
