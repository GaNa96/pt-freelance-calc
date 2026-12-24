'use client';
import Link from 'next/link';
import React, { useState } from 'react';
import { calculatePortugalTaxes, ActivityType, ActivityYear } from './taxEngine';
import { downloadICSFile, downloadPDFSummary } from './exportUtils';
import { Calculator, Calendar, Download, Lock, Globe, CheckCircle2, AlertCircle } from 'lucide-react';

type Lang = 'ru' | 'pt' | 'en' | 'uk';

const dict = {
  ru: {
    title: 'Калькулятор налогов фрилансера в Португалии',
    subtitle: 'Trabalhadores Independentes (Recibos Verdes) — Regime Simplificado',
    grossLabel: 'Ежемесячный доход (брутто, €)',
    activityLabel: 'Вид деятельности (коэффициент IRS)',
    activities: {
      services_151: 'Услуги из ст. 151 CIRS (IT, дизайн, маркетинг) — 0.75',
      other_services: 'Прочие услуги (не из списка ст. 151) — 0.35',
      goods_al: 'Продажа товаров / Alojamento Local — 0.15',
    },
    yearLabel: 'Год деятельности (льгота по IRS)',
    years: {
      year_1: '1-й год (скидка 50% на базу IRS)',
      year_2: '2-й год (скидка 25% на базу IRS)',
      year_3_plus: '3-й год и далее (без скидки)',
    },
    ssExemptLabel: 'Первые 12 месяцев работы (освобождение от Segurança Social)',
    ssAdjustLabel: 'Корректировка базы Segurança Social (-25% до +25%)',
    ptClientLabel: 'Клиенты из Португалии (учитывать Retenção na Fonte 25%)',
    netIncome: 'Чистый доход на руки',
    irsTax: 'Налог IRS (оценка в мес.)',
    ssTax: 'Segurança Social (в мес.)',
    effectiveRate: 'Общая налоговая нагрузка',
    ivaAlert: 'Превышен порог €15 000/год — требуется регистрация и начисление IVA (23%)',
    ivaOk: 'Освобождение от IVA (Art. 53.º — доход до €15 000/год)',
    retencaoNote: 'Удержание у источника (Retenção na Fonte) в мес.:',
    calendarTitle: 'Ближайшие налоговые дедлайны',
    deadlines: [
      { date: 'До 20 числа каждого месяца', task: 'Оплата Segurança Social за прошлый месяц' },
      { date: '31 янв, 30 апр, 31 июл, 31 окт', task: 'Квартальная декларация Segurança Social' },
      { date: '20 фев, 20 мая, 20 авг, 20 ноя', task: 'Подача декларации IVA (если применимо)' },
      { date: '1 апреля — 30 июня', task: 'Годовая декларация IRS (Modelo 3)' },
    ],
    exportTitle: 'Готовый налоговый план и напоминания',
    pdfBtn: 'Скачать годовой план в PDF',
    icsBtn: 'Добавить дедлайны в Календарь (.ics)',
    proBadge: 'PRO — €4.90',
  },
  pt: {
    title: 'Calculadora de Impostos para Trabalhadores Independentes',
    subtitle: 'Recibos Verdes — Regime Simplificado (Portugal)',
    grossLabel: 'Rendimento Mensal Bruto (€)',
    activityLabel: 'Tipo de Atividade (Coeficiente IRS)',
    activities: {
      services_151: 'Serviços Art. 151.º CIRS (IT, design, consultoria) — 0.75',
      other_services: 'Outros serviços não previstos no Art. 151.º — 0.35',
      goods_al: 'Venda de mercadorias / Alojamento Local — 0.15',
    },
    yearLabel: 'Ano de Atividade (Bonificação IRS)',
    years: {
      year_1: '1.º Ano (redução de 50% no coeficiente)',
      year_2: '2.º Ano (redução de 25% no coeficiente)',
      year_3_plus: '3.º Ano ou seguinte (sem redução)',
    },
    ssExemptLabel: 'Primeiros 12 meses de atividade (Isenção de Segurança Social)',
    ssAdjustLabel: 'Ajuste do rendimento relevante SS (-25% a +25%)',
    ptClientLabel: 'Clientes em Portugal (Retenção na Fonte 25%)',
    netIncome: 'Rendimento Líquido Mensal',
    irsTax: 'IRS Estimado (mensal)',
    ssTax: 'Segurança Social (mensal)',
    effectiveRate: 'Taxa Efetiva Total',
    ivaAlert: 'Ultrapassa €15.000/ano — Obrigatório cobrar e entregar IVA (23%)',
    ivaOk: 'Isenção de IVA (Art. 53.º — até €15.000/ano)',
    retencaoNote: 'Retenção na Fonte mensal estimada:',
    calendarTitle: 'Calendário de Obrigações Fiscais',
    deadlines: [
      { date: 'Até dia 20 de cada mês', task: 'Pagamento da Segurança Social' },
      { date: '31 Jan, 30 Abr, 31 Jul, 31 Out', task: 'Declaração Trimestral da Segurança Social' },
      { date: '20 Fev, 20 Mai, 20 Ago, 20 Nov', task: 'Declaração Periódica de IVA (se aplicável)' },
      { date: '1 de Abril a 30 de Junho', task: 'Entrega da Declaração Anual de IRS (Modelo 3)' },
    ],
    exportTitle: 'Resumo Anual e Lembretes Automáticos',
    pdfBtn: 'Descarregar Plano Anual em PDF',
    icsBtn: 'Exportar Prazos para Calendário (.ics)',
    proBadge: 'PRO — €4.90',
  },
  en: {
    title: 'Portugal Freelancer Tax Calculator',
    subtitle: 'Trabalhadores Independentes (Recibos Verdes) — Regime Simplificado',
    grossLabel: 'Monthly Gross Income (€)',
    activityLabel: 'Activity Type (IRS Coefficient)',
    activities: {
      services_151: 'Art. 151 CIRS Services (IT, design, marketing) — 0.75',
      other_services: 'Other services (outside Art. 151) — 0.35',
      goods_al: 'Sale of goods / Alojamento Local — 0.15',
    },
    yearLabel: 'Year of Activity (IRS Discount)',
    years: {
      year_1: '1st Year (50% discount on IRS tax base)',
      year_2: '2nd Year (25% discount on IRS tax base)',
      year_3_plus: '3rd Year onwards (standard rate)',
    },
    ssExemptLabel: 'First 12 months of activity (Segurança Social exemption)',
    ssAdjustLabel: 'Segurança Social base adjustment (-25% to +25%)',
    ptClientLabel: 'Portuguese clients (apply 25% Retenção na Fonte)',
    netIncome: 'Estimated Net Income',
    irsTax: 'Estimated IRS (monthly)',
    ssTax: 'Segurança Social (monthly)',
    effectiveRate: 'Effective Tax Rate',
    ivaAlert: 'Exceeds €15,000/yr — VAT (IVA 23%) registration required',
    ivaOk: 'VAT Exempt (Art. 53 — up to €15,000/yr)',
    retencaoNote: 'Monthly withholding tax (Retenção na Fonte):',
    calendarTitle: 'Upcoming Tax Deadlines',
    deadlines: [
      { date: 'By the 20th of each month', task: 'Segurança Social monthly payment' },
      { date: 'Jan 31, Apr 30, Jul 31, Oct 31', task: 'Segurança Social quarterly declaration' },
      { date: 'Feb 20, May 20, Aug 20, Nov 20', task: 'Periodic VAT (IVA) return (if applicable)' },
      { date: 'April 1 — June 30', task: 'Annual IRS Tax Return (Modelo 3)' },
    ],
    exportTitle: 'Annual Tax Plan & Calendar Alerts',
    pdfBtn: 'Download Annual Plan (PDF)',
    icsBtn: 'Add Deadlines to Calendar (.ics)',
    proBadge: 'PRO — €4.90',
  },
  uk: {
    title: 'Калькулятор податків фрилансера в Португалії',
    subtitle: 'Trabalhadores Independentes (Recibos Verdes) — Regime Simplificado',
    grossLabel: 'Щомісячний дохід (брутто, €)',
    activityLabel: 'Вид діяльності (коефіцієнт IRS)',
    activities: {
      services_151: 'Послуги зі ст. 151 CIRS (IT, дизайн, маркетинг) — 0.75',
      other_services: 'Інші послуги (поза списком ст. 151) — 0.35',
      goods_al: 'Продаж товарів / Alojamento Local — 0.15',
    },
    yearLabel: 'Рік діяльності (пільга з IRS)',
    years: {
      year_1: '1-й рік (знижка 50% на базу IRS)',
      year_2: '2-й рік (знижка 25% на базу IRS)',
      year_3_plus: '3-й рік і далі (без знижки)',
    },
    ssExemptLabel: 'Перші 12 місяців роботи (звільнення від Segurança Social)',
    ssAdjustLabel: 'Коригування бази Segurança Social (-25% до +25%)',
    ptClientLabel: 'Клієнти з Португалії (враховувати Retenção na Fonte 25%)',
    netIncome: 'Чистий дохід на руки',
    irsTax: 'Податок IRS (оцінка на міс.)',
    ssTax: 'Segurança Social (на міс.)',
    effectiveRate: 'Загальне податкове навантаження',
    ivaAlert: 'Перевищено поріг €15 000/рік — потрібна реєстрація та нарахування IVA (23%)',
    ivaOk: 'Звільнення від IVA (Art. 53.º — дохід до €15 000/рік)',
    retencaoNote: 'Утримання біля джерела (Retenção na Fonte) на міс.:',
    calendarTitle: 'Найближчі податкові дедлайни',
    deadlines: [
      { date: 'До 20 числа кожного місяця', task: 'Сплата Segurança Social за минулий місяць' },
      { date: '31 січ, 30 кві, 31 лип, 31 жов', task: 'Квартальна декларація Segurança Social' },
      { date: '20 лют, 20 тра, 20 сер, 20 лис', task: 'Подання декларації IVA (якщо застосовується)' },
      { date: '1 квітня — 30 червня', task: 'Річна декларація IRS (Modelo 3)' },
    ],
    exportTitle: 'Готовий податковий план та нагадування',
    pdfBtn: 'Завантажити річний план у PDF',
    icsBtn: 'Додати дедлайни в Календар (.ics)',
    proBadge: 'PRO — €4.90',
  },
};

export default function Home() {
  const [lang, setLang] = useState<Lang>('ru');
  const [monthlyGross, setMonthlyGross] = useState<number>(3000);
  const [activityType, setActivityType] = useState<ActivityType>('services_151');
  const [activityYear, setActivityYear] = useState<ActivityYear>('year_1');
  const [isFirstYearSSExempt, setIsFirstYearSSExempt] = useState<boolean>(true);
  const [ssAdjustment, setSsAdjustment] = useState<number>(0);
  const [isClientPortuguese, setIsClientPortuguese] = useState<boolean>(false);

  const t = dict[lang];
  const isPaid = typeof window !== 'undefined' && window.location.search.includes('paid=true');
  const stripeUrl = 'https://buy.stripe.com/4gM7sM7Aeefw3F03sX6J200';
  const result = calculatePortugalTaxes({
    monthlyGross,
    activityType,
    activityYear,
    ssAdjustment,
    isFirstYearSSExempt,
    isClientPortuguese,
  });

  const netPercent = monthlyGross > 0 ? (result.monthlyNet / monthlyGross) * 100 : 100;
  const irsPercent = monthlyGross > 0 ? (result.monthlyIRS / monthlyGross) * 100 : 0;
  const ssPercent = monthlyGross > 0 ? (result.monthlySS / monthlyGross) * 100 : 0;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm mb-1">
              <Calculator className="w-4 h-4" />
              <span>PT Freelance Tax & Calendar</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-slate-500 text-sm mt-1">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-1 bg-white p-1 border border-slate-200 rounded-xl shadow-sm">
          <Link href="/compare" className="whitespace-nowrap px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition">Recibos Verdes vs Lda →</Link>
         <button
              onClick={() => setLang('ru')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${lang === 'ru' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              RU
            </button>
            <button
              onClick={() => setLang('pt')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${lang === 'pt' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              PT
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${lang === 'en' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang('uk')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${lang === 'uk' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              UK
            </button>
          </div>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-slate-700">{t.grossLabel}</label>
                <span className="text-lg font-bold text-emerald-700">€{monthlyGross.toLocaleString('en-US')}</span>
              </div>
              <input
                type="range"
                min={500}
                max={15000}
                step={100}
                value={monthlyGross}
                onChange={(e) => setMonthlyGross(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t.activityLabel}</label>
              <select
                value={activityType}
                onChange={(e) => setActivityType(e.target.value as ActivityType)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm"
              >
                <option value="services_151">{t.activities.services_151}</option>
                <option value="other_services">{t.activities.other_services}</option>
                <option value="goods_al">{t.activities.goods_al}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t.yearLabel}</label>
              <select
                value={activityYear}
                onChange={(e) => setActivityYear(e.target.value as ActivityYear)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm"
              >
                <option value="year_1">{t.years.year_1}</option>
                <option value="year_2">{t.years.year_2}</option>
                <option value="year_3_plus">{t.years.year_3_plus}</option>
              </select>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFirstYearSSExempt}
                  onChange={(e) => setIsFirstYearSSExempt(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="text-sm text-slate-700">{t.ssExemptLabel}</span>
              </label>

              {!isFirstYearSSExempt && (
                <div className="pl-7">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>{t.ssAdjustLabel}</span>
                    <span className="font-semibold">
                      {ssAdjustment > 0 ? `+${Math.round(ssAdjustment * 100)}%` : `${Math.round(ssAdjustment * 100)}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-0.25}
                    max={0.25}
                    step={0.05}
                    value={ssAdjustment}
                    onChange={(e) => setSsAdjustment(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </div>
              )}

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isClientPortuguese}
                  onChange={(e) => setIsClientPortuguese(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span className="text-sm text-slate-700">{t.ptClientLabel}</span>
              </label>
            </div>
          </section>
          <section className="lg:col-span-6 space-y-6">
                      {/* Блок 3-месячных (квартальных) отчетов */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-800 text-base">
                  {lang === 'ru'
                    ? 'Квартальный отчет (за 3 месяца)'
                    : lang === 'pt'
                    ? 'Declaração Trimestral (3 meses)'
                    : lang === 'uk'
                    ? 'Квартальний звіт (за 3 місяці)'
                    : 'Quarterly Report (3 Months)'}
                </h2>
                <span className="text-xs font-medium px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full">
                  Segurança Social & IVA
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500">
                    {lang === 'ru' ? 'Оборот за 3 мес.' : lang === 'pt' ? 'Faturação (3 meses)' : lang === 'uk' ? 'Оборот за 3 міс.' : '3-Month Turnover'}
                  </p>
                  <p className="text-lg font-bold text-slate-900">
                    €{Math.round(monthlyGross * 3).toLocaleString()}
                  </p>
                </div>

                <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100">
                  <p className="text-xs text-blue-800">
                    {lang === 'ru' ? 'Взносы SS за квартал' : lang === 'pt' ? 'SS no trimestre' : lang === 'uk' ? 'Внески SS за квартал' : 'Quarterly SS Total'}
                  </p>
                  <p className="text-lg font-bold text-blue-900">
                    €{Math.round(result.monthlySS * 3).toLocaleString()}
                  </p>
                </div>

                <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-100">
                  <p className="text-xs text-amber-800">
                    {lang === 'ru' ? 'IVA (23%) за квартал' : lang === 'pt' ? 'IVA (23%) trimestre' : lang === 'uk' ? 'IVA (23%) за квартал' : 'Quarterly IVA (23%)'}
                  </p>
                  <p className="text-lg font-bold text-amber-900">
                    {result.requiresIVA ? `€${Math.round(monthlyGross * 3 * 0.23).toLocaleString()}` : '€0'}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-500">
                {lang === 'ru'
                  ? 'Сроки подачи отчета за 3 месяца: до 31 января, 30 апреля, 31 июля и 31 октября (Segurança Social Direta).'
                  : lang === 'pt'
                  ? 'Prazos de entrega: até 31 de janeiro, 30 de abril, 31 de julho e 31 de outubro (Segurança Social Direta).'
                  : lang === 'uk'
                  ? 'Терміни подання звіту за 3 місяці: до 31 січня, 30 квітня, 31 липня та 31 жовтня (Segurança Social Direta).'
                  : 'Filing deadlines: Jan 31, Apr 30, Jul 31, and Oct 31 via Segurança Social Direta.'}
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-sm text-slate-500">{t.netIncome}</p>
                  <p className="text-3xl font-bold text-emerald-600">€{Math.round(result.monthlyNet).toLocaleString('en-US')}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">{t.effectiveRate}</p>
                  <p className="text-lg font-semibold text-slate-800">{result.effectiveTaxRate.toFixed(1)}%</p>
                </div>
              </div>

              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                <div style={{ width: `${netPercent}%` }} className="bg-emerald-500 transition-all" />
                <div style={{ width: `${irsPercent}%` }} className="bg-amber-500 transition-all" />
                <div style={{ width: `${ssPercent}%` }} className="bg-blue-500 transition-all" />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <p className="text-xs text-amber-800">{t.irsTax}</p>
                  <p className="text-lg font-bold text-amber-900">€{Math.round(result.monthlyIRS).toLocaleString()}</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-xs text-blue-800">{t.ssTax}</p>
                  <p className="text-lg font-bold text-blue-900">€{Math.round(result.monthlySS).toLocaleString('en-US')}</p>
                </div>
              </div>

              <div className={`p-3 rounded-xl text-xs flex items-start gap-2 ${result.requiresIVA ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}>
                {result.requiresIVA ? <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> : <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                <div>
                  <p className="font-medium">{result.requiresIVA ? t.ivaAlert : t.ivaOk}</p>
                  {result.retencaoNaFonte > 0 && (
                    <p className="mt-1">{t.retencaoNote} <strong>€{Math.round(result.retencaoNaFonte)}</strong></p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-2 font-semibold text-slate-800 mb-3">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <h2>{t.calendarTitle}</h2>
              </div>
              <ul className="space-y-2.5 text-sm">
                {t.deadlines.map((item, idx) => (
                  <li key={idx} className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-100 pb-2 last:border-none last:pb-0">
                    <span className="font-medium text-emerald-700">{item.date}</span>
                    <span className="text-slate-600">{item.task}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-base">{t.exportTitle}</h3>
                <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded-full border border-emerald-500/30">
                  {t.proBadge}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => (isPaid ? downloadPDFSummary(result) : window.open(stripeUrl, '_blank'))}
                  className="flex items-center justify-center gap-2 bg-white text-slate-900 hover:bg-slate-100 font-medium py-2.5 px-4 rounded-xl text-sm transition"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{t.pdfBtn}</span>
                </button>
                <button
                  onClick={() => (isPaid ? downloadICSFile(lang) : window.open(stripeUrl, '_blank'))}
                  className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-medium py-2.5 px-4 rounded-xl text-sm transition"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.icsBtn}</span>
                </button>
              </div>
            </div>
          </section>
        </div>
        {/* Блок FAQ для доверия и SEO */}
        <section className="mt-12 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-900 mb-6">
            {lang === 'ru' ? 'Частые вопросы о налогах в Португалии' : 'Perguntas Frequentes (Recibos Verdes)'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h3 className="font-semibold text-slate-900 mb-1">
                {lang === 'ru' ? 'Когда нужно начинать платить IVA (НДС)?' : 'Quando sou obrigado a cobrar IVA?'}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {lang === 'ru'
                  ? 'Если ваш годовой оборот превышает €15 000 (порог Artigo 53.º), вы теряете освобождение и обязаны начислять 23% IVA португальским клиентам.'
                  : 'Se o volume de negócios anual ultrapassar €15.000, perde a isenção do Art. 53.º e passa a liquidar IVA (23% no continente).'}
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-1">
                {lang === 'ru' ? 'Как работает скидка 50% и 25% на IRS?' : 'Como funciona a redução do coeficiente IRS?'}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {lang === 'ru'
                  ? 'При первом открытии деятельности налогооблагаемая база снижается на 50% в 1-й год и на 25% во 2-й год, если у вас нет доходов по контракту (Категория A).'
                  : 'No 1.º ano de atividade o coeficiente é reduzido em 50% e no 2.º ano em 25%, desde que não tenha rendimentos de trabalho dependente (Categoria A).'}
              </p>
            </div>
          </div>
        </section>

        {/* Подвал */}
        <footer className="mt-8 text-center text-xs text-slate-400 pb-6">
          <p>
            {lang === 'ru'
              ? 'Расчеты носят информационный характер и основаны на правилах Regime Simplificado (Португалия). Проконсультируйтесь с сертифицированным бухгалтером (Contabilista Certificado).'
              : 'Os cálculos são meramente indicativos (Regime Simplificado). Consulte sempre um Contabilista Certificado.'}
          </p>
        </footer>
      </div>
    </main>
  );
}


