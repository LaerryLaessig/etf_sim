export const formatEUR = (val, showSign = false) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    signDisplay: showSign ? 'always' : 'auto'
  }).format(val);
};

export function runSimulation(values) {
  const {
    currentAge, startYear, inflationRate, startCapital,
    monthlySavings, yearlyOneTimeInvestment, yieldSavings, durationSavings,
    // New and renamed parameters for payout strategy
    payoutStrategy, yieldPayoutRatio, fixedPayoutAmount, fixedPayoutPercentage,
    yieldPayout, durationPayout, taxRate, taxExemption,
    oneTimePayments = [], plan, actualValues = [],
    statutoryPension = 0, pensionStatementYear = 2025, pensionIncreaseRate = 0,
    companyPension = 0, privatePension = 0,
    pensionKvRate = 8.1, pensionPvRate = 3.4, pensionTaxRate = 15.0
  } = values;

  const results = [];
  let currentCapital = startCapital;
  let totalInvested = startCapital; // This tracks the sum of all deposits
  let runningAge = currentAge;
  let runningYear = startYear;

  const iRate = inflationRate / 100;
  const pIncrease = pensionIncreaseRate / 100;
  const ySavings = yieldSavings / 100;
  const yPayout = yieldPayout / 100;
  const tRate = taxRate / 100;
  const tExemption = taxExemption / 100;
  const effectiveTaxRate = tRate * (1 - tExemption);

  // 1. Savings Phase
  for (let i = 1; i <= durationSavings; i++) {
    runningAge++;
    runningYear++;

    const monthlySavingsYear = monthlySavings * 12;
    const specificOneTimePaymentsForYear = oneTimePayments.filter(p => parseInt(p.year) === runningYear);
    const specificOneTimeAmount = specificOneTimePaymentsForYear.reduce((sum, p) => sum + parseFloat(p.amount), 0);

    const yearlyTotalDeposits = monthlySavingsYear + yearlyOneTimeInvestment + specificOneTimeAmount;
    totalInvested += yearlyTotalDeposits; // Accumulate total invested capital

    const interest = (currentCapital * ySavings) + (monthlySavingsYear * (ySavings / 2));
    currentCapital += yearlyTotalDeposits + interest;

    results.push(createResultRow('savings', runningAge, runningYear, currentCapital, {
      deposits: monthlySavingsYear,
      oneTime: yearlyOneTimeInvestment,
      specificOneTime: specificOneTimeAmount,
      specificOneTimeDetails: specificOneTimePaymentsForYear,
      interest,
      startYear,
      currentYear: new Date().getFullYear(),
      iRate,
      plan,
      actualValues
    }));
  }

  const summary = {
    endSavingsCapital: currentCapital,
    totalInvested: totalInvested, // total invested up to end of savings phase
    firstMonthlyPayout: 0,
    totalMonthlyNetto: 0
  };

  // Initial values for fixed amount strategy, adjusted for inflation
  const payoutStartYear = startYear + durationSavings; // Year before payout starts, for inflation calc

  // 2. Payout Phase
  for (let i = 1; i <= durationPayout; i++) {
    runningAge++;
    runningYear++;

    const generatedYield = currentCapital * yPayout;
    let yearlyPayoutBrutto = 0;
    let capitalBeforePayout = currentCapital + generatedYield; // Capital after yield, before withdrawal

    // Determine yearlyPayoutBrutto based on strategy
    switch (payoutStrategy) {
      case 'yieldOnly':
        yearlyPayoutBrutto = generatedYield * (yieldPayoutRatio / 100);
        break;
      case 'fixedAmount':
        // Adjust fixed amount for inflation from the start of the payout phase
        yearlyPayoutBrutto = (fixedPayoutAmount * 12) * Math.pow(1 + iRate, runningYear - payoutStartYear);
        break;
      case 'fixedPercentage':
        yearlyPayoutBrutto = capitalBeforePayout * (fixedPayoutPercentage / 100);
        break;
      default:
        yearlyPayoutBrutto = generatedYield * (yieldPayoutRatio / 100); // Fallback
    }

    const specificOneTimePaymentsForYear = oneTimePayments.filter(p => parseInt(p.year) === runningYear);
    const specificOneTimeAmount = specificOneTimePaymentsForYear.reduce((sum, p) => sum + parseFloat(p.amount), 0);

    // Ensure we don't withdraw more than available capital
    if (yearlyPayoutBrutto > capitalBeforePayout) {
      yearlyPayoutBrutto = capitalBeforePayout;
    }

    currentCapital = capitalBeforePayout - yearlyPayoutBrutto + specificOneTimeAmount;

    // Tax calculation: This is a simplified approach.
    // It assumes that any withdrawal is taxed based on the overall profit ratio of the portfolio.
    // A more precise calculation would track the cost basis of each withdrawal.
    // For now, we'll use the profit ratio of the capital *before* the current withdrawal.
    const profitRatioForTax = Math.max(0, (capitalBeforePayout - totalInvested) / capitalBeforePayout);
    const estimatedTax = yearlyPayoutBrutto * profitRatioForTax * effectiveTaxRate;
    const yearlyPayoutNetto = Math.max(0, yearlyPayoutBrutto - estimatedTax);
    const etfMonthlyNetto = yearlyPayoutNetto / 12;

    // Calculate Statutory Pension with increases from statement year to running year
    const yearsSinceStatement = Math.max(0, runningYear - pensionStatementYear);
    const currentStatutoryPensionBrutto = statutoryPension * Math.pow(1 + pIncrease, yearsSinceStatement);

    const kvRate = pensionKvRate / 100;
    const pvRate = pensionPvRate / 100;
    const pTaxRate = pensionTaxRate / 100;

    const statutorySocialSecurity = currentStatutoryPensionBrutto * (kvRate + pvRate);

    // Taxable portion moves towards 100% (simplified German law)
    const taxablePortion = Math.min(1, 0.84 + (runningYear - 2024) * 0.01);
    const estimatedPensionTax = Math.max(0, (currentStatutoryPensionBrutto * taxablePortion - 1000) * pTaxRate);

    const currentStatutoryPensionNetto = Math.max(0, currentStatutoryPensionBrutto - statutorySocialSecurity - estimatedPensionTax);

    // Total Income from all sources
    const totalMonthlyNetto = etfMonthlyNetto + currentStatutoryPensionNetto + companyPension + privatePension;

    if (i === 1) {
      summary.firstMonthlyPayout = yearlyPayoutBrutto / 12;
      summary.totalMonthlyNetto = totalMonthlyNetto;
    }

    if (currentCapital < 0) currentCapital = 0; // Ensure capital doesn't go negative after all operations

    results.push(createResultRow('payout', runningAge, runningYear, currentCapital, {
      payoutBrutto: yearlyPayoutBrutto,
      monthlyNetto: etfMonthlyNetto,
      statutoryPensionBrutto: currentStatutoryPensionBrutto,
      statutoryPensionNetto: currentStatutoryPensionNetto,
      statutorySocialSecurity,
      statutoryTax: estimatedPensionTax,
      otherPensions: companyPension + privatePension,
      totalMonthlyNetto,
      interest: generatedYield,
      specificOneTime: specificOneTimeAmount,
      specificOneTimeDetails: specificOneTimePaymentsForYear,
      startYear,
      currentYear: new Date().getFullYear(),
      iRate,
      plan,
      actualValues
    }));

    if (currentCapital === 0) break;
  }

  return { rows: results, summary };
}

function createResultRow(phase, age, year, capital, context) {
  const { iRate, startYear, currentYear, plan, actualValues } = context;

  const inflationFactorFromStart = Math.pow(1 + iRate, year - startYear);
  const inflationFactorFromNow = Math.pow(1 + iRate, Math.max(0, year - currentYear));
  const planValue = plan && plan[year] ? plan[year] : null;
  const actuals = (actualValues || []).filter(v => parseInt(v.year) === year);

  const row = {
    phase,
    age,
    year,
    capital,
    planDelta: planValue !== null ? capital - planValue : null,
    actuals,
    purchasingPowerStart: capital / inflationFactorFromStart,
    purchasingPowerNow: capital / inflationFactorFromNow
  };

  if (phase === 'savings') {
    row.deposits = context.deposits;
    row.oneTime = context.oneTime;
    row.specificOneTime = context.specificOneTime;
    row.specificOneTimeDetails = context.specificOneTimeDetails;
    row.interest = context.interest;
  } else {
    row.payoutBrutto = context.payoutBrutto;
    row.monthlyNetto = context.monthlyNetto; // This is the ETF part
    row.statutoryPensionBrutto = context.statutoryPensionBrutto;
    row.statutoryPensionNetto = context.statutoryPensionNetto;
    row.statutorySocialSecurity = context.statutorySocialSecurity;
    row.statutoryTax = context.statutoryTax;
    row.otherPensions = context.otherPensions;
    row.totalMonthlyNetto = context.totalMonthlyNetto;
    row.interest = context.interest;
    row.specificOneTime = context.specificOneTime;
    row.specificOneTimeDetails = context.specificOneTimeDetails;
    row.monthlyNettoPurchasingPowerNow = context.totalMonthlyNetto / inflationFactorFromNow;
  }

  return row;
}