export type RuleVolatility = 'high' | 'medium' | 'low';
export type FindingSource = 'deterministic_rule' | 'semantic_llm';

export const VOLATILITY_FRESHNESS_DAYS: Readonly<Record<RuleVolatility, number>> = { high: 90, medium: 180, low: 365 };

export interface ComplianceRuleMeta {
  readonly ruleId: string;
  readonly sourceCitation: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly lastVerifiedAt: string;
  readonly volatility: RuleVolatility;
}

export interface ComplianceFinding {
  readonly ruleId: string;
  readonly severity: 'blocker' | 'warning' | 'info';
  readonly message: string;
  readonly source: FindingSource;
  readonly sourceCitation: string;
}

export interface ComplianceDocument {
  readonly docId: string;
  readonly text: string;
  readonly fields: Readonly<Record<string, string | number | boolean>>;
}

export type RuleEvaluator = (doc: ComplianceDocument, meta: ComplianceRuleMeta) => ComplianceFinding | null;

export interface HybridComplianceRule {
  readonly meta: ComplianceRuleMeta;
  readonly evaluate?: RuleEvaluator;
}

export interface ComplianceCheckOptions {
  readonly asOfDate: string;
  readonly offlineOnly?: boolean;
  readonly remoteLlmAllowed?: boolean;
  readonly semanticSuggestions?: readonly Omit<ComplianceFinding, 'source'>[];
}

export interface ComplianceCheckReport {
  readonly schemaVersion: 'ComplianceResult/v2';
  readonly domain: 'hs-classify';
  readonly offlineOnlyEnforced: boolean;
  readonly disclaimer: string;
  readonly deterministicFindings: readonly ComplianceFinding[];
  readonly semanticFindings: readonly ComplianceFinding[];
  readonly freshnessWarnings: readonly string[];
  readonly passedDeterministicGate: boolean;
}

function daysBetween(laterIso: string, earlierIso: string): number {
  return Math.floor((Date.parse(`${laterIso}T00:00:00Z`) - Date.parse(`${earlierIso}T00:00:00Z`)) / 86_400_000);
}

export const DEFAULT_HS_CLASSIFY_RULES: readonly HybridComplianceRule[] = [
  {
    meta: {
      ruleId: 'HS-FORMAT-10D-01',
      sourceCitation: 'GACC Import & Export Tariff Schedule (10-Digit HS Code Format)',
      effectiveFrom: '2026-01-01',
      effectiveTo: '2026-12-31',
      lastVerifiedAt: '2026-04-20',
      volatility: 'high',
    },
    evaluate: (doc, meta) => {
      const code = String(doc.fields['hsCode'] ?? '');
      if (!/^\d{10}$/.test(code)) {
        return {
          ruleId: meta.ruleId,
          severity: 'blocker',
          message: `HS code "${code}" is not a valid 10-digit customs tariff code.`,
          source: 'deterministic_rule',
          sourceCitation: meta.sourceCitation,
        };
      }
      return null;
    },
  },
];

export function runHsClassifyCheckV2(
  doc: ComplianceDocument,
  rules: readonly HybridComplianceRule[] = DEFAULT_HS_CLASSIFY_RULES,
  options: ComplianceCheckOptions = { asOfDate: '2026-06-01', offlineOnly: true },
): ComplianceCheckReport {
  const offlineOnly = options.offlineOnly ?? true;
  if (offlineOnly && options.remoteLlmAllowed) {
    throw new Error('Trade confidentiality guard: remoteLlmAllowed is forbidden when offlineOnly is enforced.');
  }
  const deterministicFindings: ComplianceFinding[] = [];
  const freshnessWarnings: string[] = [];
  for (const rule of rules) {
    const { meta } = rule;
    const maxDays = VOLATILITY_FRESHNESS_DAYS[meta.volatility];
    if (options.asOfDate < meta.effectiveFrom || options.asOfDate > meta.effectiveTo) {
      freshnessWarnings.push(`Rule ${meta.ruleId} is outside effective dates.`);
    } else if (daysBetween(options.asOfDate, meta.lastVerifiedAt) > maxDays) {
      freshnessWarnings.push(`Rule ${meta.ruleId} exceeded ${maxDays}d high-volatility freshness budget.`);
    }
    const finding = rule.evaluate?.(doc, meta);
    if (finding) deterministicFindings.push({ ...finding, source: 'deterministic_rule' });
  }
  return {
    schemaVersion: 'ComplianceResult/v2',
    domain: 'hs-classify',
    offlineOnlyEnforced: offlineOnly,
    disclaimer: 'Advisory HS classification check only; not a binding customs advance ruling.',
    deterministicFindings,
    semanticFindings: (options.semanticSuggestions ?? []).map((s) => ({ ...s, source: 'semantic_llm' })),
    freshnessWarnings,
    passedDeterministicGate: !deterministicFindings.some((f) => f.severity === 'blocker'),
  };
}
