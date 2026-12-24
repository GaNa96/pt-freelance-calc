'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Building2, User, CheckCircle2 } from 'lucide-react';
import { Download, Lock } from 'lucide-react';
import { downloadComparePDF } from '../exportUtils';
type Lang = 'ru' | 'pt' | 'en' | 'ua';

const TRANSLATIONS = {
  ru: {
    back: 'Назад к калькулятору Recibos Verdes',
    title: 'Recibos Verdes vs Unipessoal Lda в Португалии',
    subtitle:
      'Сравните чистый годовой доход на руки при обороте от €25 000 до €150 000 (с учетом бухгалтера для Lda и налога на дивиденды 28%).',
    revenueLabel: 'Годовой оборот',
    expensesLabel: 'Бизнес-расходы / мес',
    accountantLabel: 'Бухгалтер Lda / мес',
    betterBadge: 'Выгоднее',
    rvNetLabel: 'Чистыми на руки в год',
    ldaNetLabel: 'Чистыми на руки в год (зарплата + дивиденды)',
    monthShort: 'мес',
    rvTaxes: 'Налоги и взносы (IRS + SS):',
    rvAccountant: 'Бухгалтер:',
    rvNoAccountant: 'не требуется',
    ldaTaxes: 'Все налоги (TSU + IRC + 28% дивиденды):',
    ldaAccountant: 'Бухгалтер за год:',
    verdictLda: (rev: string, diff: string) =>
      `При обороте €${rev} открытие Unipessoal Lda экономит около €${diff} в год`,
    verdictRv: (rev: string, diff: string) =>
      `При обороте €${rev} выгоднее оставаться на Recibos Verdes (экономия €${diff} в год)`,
    verdictNote:
      'Расчет предполагает выплату всей оставшейся прибыли через дивиденды (28%). Если оставлять деньги на счете компании, экономия Lda еще выше.',
  },
  pt: {
    back: 'Voltar ao simulador Recibos Verdes',
    title: 'Recibos Verdes vs Sociedade Unipessoal Lda',
    subtitle:
      'Compare o rendimento líquido anual entre trabalhador independente e empresa Unipessoal Lda (incluindo contabilista e taxa de 28%).',
    revenueLabel: 'Faturação anual',
    expensesLabel: 'Despesas mensais',
    accountantLabel: 'Contabilista Lda / mês',
    betterBadge: 'Mais vantajoso',
    rvNetLabel: 'Líquido anual estimado',
    ldaNetLabel: 'Líquido anual (salário + dividendos)',
    monthShort: 'mês',
    rvTaxes: 'Impostos e contribuições (IRS + SS):',
    rvAccountant: 'Contabilista:',
    rvNoAccountant: 'dispensado',
    ldaTaxes: 'Todos os impostos (TSU + IRC + 28% dividendos):',
    ldaAccountant: 'Contabilista anual:',
    verdictLda: (rev: string, diff: string) =>
      `Com faturação de €${rev}, abrir Unipessoal Lda poupa cerca de €${diff} por ano`,
    verdictRv: (rev: string, diff: string) =>
      `Com faturação de €${rev}, compensa manter-se a Recibos Verdes (poupança de €${diff}/ano)`,
    verdictNote:
      'Assume distribuição total dos lucros em dividendos (28%). Se mantiver capital na empresa, a poupança é ainda maior.',
  },
  en: {
    back: 'Back to Recibos Verdes Calculator',
    title: 'Recibos Verdes vs Unipessoal Lda in Portugal',
    subtitle:
      'Compare your net annual take-home income from €25,000 to €150,000 turnover (including mandatory Lda accountant and 28% dividend tax).',
    revenueLabel: 'Annual turnover',
    expensesLabel: 'Business expenses / mo',
    accountantLabel: 'Lda accountant / mo',
    betterBadge: 'More profitable',
    rvNetLabel: 'Estimated net annual income',
    ldaNetLabel: 'Net annual income (salary + dividends)',
    monthShort: 'mo',
    rvTaxes: 'Taxes & Social Security (IRS + SS):',
    rvAccountant: 'Accountant:',
    rvNoAccountant: 'not required',
    ldaTaxes: 'Total taxes (TSU + IRC + 28% dividends):',
    ldaAccountant: 'Annual accountant fee:',
    verdictLda: (rev: string, diff: string) =>
      `At €${rev} turnover, opening a Unipessoal Lda saves around €${diff} per year`,
    verdictRv: (rev: string, diff: string) =>
      `At €${rev} turnover, staying on Recibos Verdes is better (saves €${diff} per year)`,
    verdictNote:
      'Assumes 100% of net profits are distributed as dividends (28% flat tax). Retaining profits inside the company increases Lda savings.',
  },
  ua: {
    back: 'Назад до калькулятора Recibos Verdes',
    title: 'Recibos Verdes vs Unipessoal Lda у Португалії',
    subtitle:
      'Порівняйте чистий річний дохід на руки при обороті від €25 000 до €150 000 (з урахуванням бухгалтера для Lda та податку на дивіденди 28%).',
    revenueLabel: 'Річний оборот',
    expensesLabel: 'Бізнес-витрати / міс',
    accountantLabel: 'Бухгалтер Lda / міс',
    betterBadge: 'Вигідніше',
    rvNetLabel: 'Чистими на руки за рік',
    ldaNetLabel: 'Чистими на руки за рік (зарплата + дивіденди)',
    monthShort: 'міс',
    rvTaxes: 'Податки та внески (IRS + SS):',
    rvAccountant: 'Бухгалтер:',
    rvNoAccountant: 'не потрібен',
    ldaTaxes: 'Усі податки (TSU + IRC + 28% дивіденди):',
    ldaAccountant: 'Бухгалтер за рік:',
    verdictLda: (rev: string, diff: string) =>
      `При обороті €${rev} відкриття Unipessoal Lda заощаджує близько €${diff} на рік`,
    verdictRv: (rev: string, diff: string) =>
      `При обороті €${rev} вигідніше залишатися на Recibos Verdes (економія €${diff} на рік)`,
    verdictNote:
      'Розрахунок передбачає виплату всього прибутку через дивіденди (28%). Якщо залишати кошти на рахунку компанії, економія Lda ще вища.',
  },
};

export default function ComparePage() {
  const [lang, setLang] = useState<Lang>('ru');
  const [annualRevenue, setAnnualRevenue] = useState<number>(60000);
  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(300);
  const [accountantFee, setAccountantFee] = useState<number>(180);

  const t = TRANSLATIONS[lang];

  const calcRecibosVerdes = (rev: number) => {
    const taxableIRS = rev * 0.75;
    let irs = 0;
    if (taxableIRS <= 20000) irs = taxableIRS * 0.18;
    else if (taxableIRS <= 40000) irs = 3600 + (taxableIRS - 20000) * 0.30;
    else if (taxableIRS <= 80000) irs = 9600 + (taxableIRS - 40000) * 0.40;
    else irs = 25600 + (taxableIRS - 80000) * 0.45;

    const ssBase = Math.min(rev * 0.7, 12 * 537.13 * 12);
    const ss = ssBase * 0.214;
    const net = rev - irs - ss - monthlyExpenses * 12;
    return { net, taxes: irs + ss };
  };

  const calcLda = (rev: number) => {
    const smnMonthly = 920;
    const annualGrossSalary = smnMonthly * 14;
    const tsuCompany = annualGrossSalary * 0.2375;
    const ssWorker = annualGrossSalary * 0.11;
    const annualAccountant = accountantFee * 12;
    const businessExpenses = monthlyExpenses * 12;

    const profitBeforeIRC = Math.max(
      0,
      rev - annualGrossSalary - tsuCompany - annualAccountant - businessExpenses
    );

    const irc =
      profitBeforeIRC <= 50000
        ? profitBeforeIRC * 0.16
        : 50000 * 0.16 + (profitBeforeIRC - 50000) * 0.20;

    const netProfitAfterIRC = profitBeforeIRC - irc;
    const dividendTax = netProfitAfterIRC * 0.28;
    const netDividends = netProfitAfterIRC - dividendTax;
    const netSalary = annualGrossSalary - ssWorker;

    const totalNet = netSalary + netDividends;
    const totalTaxes = tsuCompany + ssWorker + irc + dividendTax;
    return { net: totalNet, taxes: totalTaxes, annualAccountant };
  };

  const rv = calcRecibosVerdes(annualRevenue);
  const lda = calcLda(annualRevenue);
  const diff = lda.net - rv.net;
  const isLdaBetter = diff > 0;
const isPaid = typeof window !== 'undefined' && window.location.search.includes('paid=true');
const stripeUrl = 'https://buy.stripe.com/4gMfZiaMq5J0cbw4x16J201';

 return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.back}</span>
          </Link>

          <div className="flex bg-white rounded-xl p-1 border border-slate-200 text-xs font-semibold">
            {(['ru', 'pt', 'en', 'ua'] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                className={`px-3 py-1.5 rounded-lg uppercase transition ${
                  lang === code ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        <header className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.title}</h1>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">{t.subtitle}</p>
        </header>

        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600">{t.revenueLabel}</span>
              <span className="font-bold text-emerald-600">€{annualRevenue.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={25000}
              max={150000}
              step={2500}
              value={annualRevenue}
              onChange={(e) => setAnnualRevenue(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600">{t.expensesLabel}</span>
              <span className="font-bold text-slate-800">€{monthlyExpenses}</span>
            </div>
            <input
              type="range"
              min={0}
              max={2000}
              step={50}
              value={monthlyExpenses}
              onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600">{t.accountantLabel}</span>
              <span className="font-bold text-slate-800">€{accountantFee}</span>
            </div>
            <input
              type="range"
              min={120}
              max={350}
              step={10}
              value={accountantFee}
              onChange={(e) => setAccountantFee(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className={`bg-white p-6 rounded-2xl border-2 transition ${
              !isLdaBetter ? 'border-emerald-500 shadow-md' : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 font-bold text-lg">
                <User className="w-5 h-5 text-emerald-600" />
                <span>Recibos Verdes</span>
              </div>
              {!isLdaBetter && (
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-full">
                  {t.betterBadge}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">{t.rvNetLabel}</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">€{Math.round(rv.net).toLocaleString()}</p>
            <p className="text-sm text-slate-500 mt-1">
              (€{Math.round(rv.net / 12).toLocaleString()} / {t.monthShort})
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <p>
                • {t.rvTaxes} <strong>€{Math.round(rv.taxes).toLocaleString()}</strong>
              </p>
              <p>
                • {t.rvAccountant} <strong>€0</strong> ({t.rvNoAccountant})
              </p>
            </div>
          </div>

          <div
            className={`bg-white p-6 rounded-2xl border-2 transition ${
              isLdaBetter ? 'border-emerald-500 shadow-md' : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 font-bold text-lg">
                <Building2 className="w-5 h-5 text-blue-600" />
                <span>Unipessoal Lda</span>
              </div>
              {isLdaBetter && (
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-full">
                  {t.betterBadge}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">{t.ldaNetLabel}</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">€{Math.round(lda.net).toLocaleString()}</p>
            <p className="text-sm text-slate-500 mt-1">
              (€{Math.round(lda.net / 12).toLocaleString()} / {t.monthShort})
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <p>
                • {t.ldaTaxes} <strong>€{Math.round(lda.taxes).toLocaleString()}</strong>
              </p>
              <p>
                • {t.ldaAccountant} <strong>€{Math.round(lda.annualAccountant).toLocaleString()}</strong>
              </p>
            </div>
          </div>
        </section>

        <section className="bg-slate-900 text-white p-6 rounded-2xl shadow-md">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-lg">
                {isLdaBetter
                  ? t.verdictLda(annualRevenue.toLocaleString(), Math.round(diff).toLocaleString())
                  : t.verdictRv(annualRevenue.toLocaleString(), Math.round(Math.abs(diff)).toLocaleString())}
              </p>
              <p className="text-slate-300 text-sm mt-1">{t.verdictNote}</p>
               <button
                onClick={() =>
                  isPaid
                    ? downloadComparePDF({
                        annualRevenue,
                        monthlyExpenses,
                        accountantFee,
                        rvNet: rv.net,
                        rvTaxes: rv.taxes,
                        ldaNet: lda.net,
                        ldaTaxes: lda.taxes,
                        annualAccountant: lda.annualAccountant,
                      })
                    : window.open(stripeUrl, '_blank')
                }
                className="mt-4 inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2.5 rounded-xl text-sm transition"
              >
                {isPaid ? <Download className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                <span>
                  {lang === 'ru'
                    ? 'Скачать PDF-отчет сравнения (€4.90)'
                    : lang === 'pt'
                    ? 'Descarregar Relatório PDF (€4.90)'
                    : lang === 'ua'
                    ? 'Завантажити PDF-звіт порівняння (€4.90)'
                    : 'Download Comparison PDF Report (€4.90)'}
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

