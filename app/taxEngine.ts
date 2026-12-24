export type ActivityType = 'services_151' | 'other_services' | 'goods_al';
export type ActivityYear = 'year_1' | 'year_2' | 'year_3_plus';

export interface TaxInput {
  monthlyGross: number;
  activityType: ActivityType;
  activityYear: ActivityYear;
  ssAdjustment: number; // от -0.25 до +0.25
  isFirstYearSSExempt: boolean;
  isClientPortuguese: boolean;
}

export function calculatePortugalTaxes(input: TaxInput) {
  const annualGross = input.monthlyGross * 12;

  // 1. Коэффициент IRS (Regime Simplificado)
  const baseCoeffMap: Record<ActivityType, number> = {
    services_151: 0.75,
    other_services: 0.35,
    goods_al: 0.15,
  };
  let coeff = baseCoeffMap[input.activityType];

  // Льгота первых лет (50% в 1-й год, 25% во 2-й год)
  if (input.activityYear === 'year_1') coeff *= 0.5;
  if (input.activityYear === 'year_2') coeff *= 0.75;

  const taxableIncome = annualGross * coeff;

  // Упрощенная прогрессивная оценка IRS (с учетом Mínimo de Existência ~€12,180)
  let annualIRS = 0;
  if (taxableIncome > 12180) {
    if (taxableIncome <= 20000) annualIRS = (taxableIncome - 12180) * 0.16;
    else if (taxableIncome <= 40000) annualIRS = 1250 + (taxableIncome - 20000) * 0.26;
    else annualIRS = 6450 + (taxableIncome - 40000) * 0.37;
  }
  const monthlyIRS = annualIRS / 12;

  // 2. Segurança Social (21.4% от 70% услуг или 20% товаров)
  let monthlySS = 0;
  if (!input.isFirstYearSSExempt) {
    const ssBaseRatio = input.activityType === 'goods_al' ? 0.20 : 0.70;
    const adjustedBase = input.monthlyGross * ssBaseRatio * (1 + input.ssAdjustment);
    monthlySS = Math.max(20, adjustedBase * 0.214); // Минимум €20/мес
  }

  // 3. Проверка порога IVA (Art. 53 — €15,000 в год)
  const requiresIVA = annualGross > 15000;
  const retencaoNaFonte =
    input.isClientPortuguese && annualGross > 15000 ? input.monthlyGross * 0.25 : 0;

  const monthlyNet = input.monthlyGross - monthlyIRS - monthlySS;

  return {
    monthlyGross: input.monthlyGross,
    monthlyNet: Math.max(0, monthlyNet),
    monthlyIRS,
    monthlySS,
    effectiveTaxRate: input.monthlyGross > 0 ? ((monthlyIRS + monthlySS) / input.monthlyGross) * 100 : 0,
    requiresIVA,
    retencaoNaFonte,
  };
}
