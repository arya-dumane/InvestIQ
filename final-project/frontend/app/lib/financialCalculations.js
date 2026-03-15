/**
 * InvestIQ — Financial Calculation Engine
 * All formulas are standard financial mathematics used by AMFI/BSE/NSE
 */

// ─── CORE SIP FORMULAS ────────────────────────────────────────────────────────

/**
 * Inflation-adjusted Future Value of a goal
 * FV = P × (1 + r)^n
 * where r = annual inflation rate, n = years
 */
export function calcFutureGoalValue(presentCost, inflationRate, years) {
  if (presentCost <= 0 || years <= 0) return 0
  return presentCost * Math.pow(1 + inflationRate / 100, years)
}

/**
 * Required Monthly SIP to accumulate a target corpus
 * SIP = FV × r / (((1+r)^n − 1) × (1+r))
 * This is the standard SIP formula used by all AMFI-registered platforms
 * where r = monthly rate = annualReturn/12/100, n = total months
 */
export function calcMonthlySIP(futureValue, annualReturn, years) {
  const r = annualReturn / 100 / 12
  const n = years * 12
  if (r === 0) return futureValue / n
  if (n === 0) return 0
  return (futureValue * r) / ((Math.pow(1 + r, n) - 1) * (1 + r))
}

/**
 * Future Value of a SIP investment (corpus at maturity)
 * FV = SIP × (((1+r)^n − 1) / r) × (1+r)
 */
export function calcSIPFutureValue(monthlySIP, annualReturn, years) {
  const r = annualReturn / 100 / 12
  const n = years * 12
  if (r === 0) return monthlySIP * n
  return monthlySIP * (((Math.pow(1 + r, n) - 1) / r) * (1 + r))
}

/**
 * Future Value of a Lump Sum investment
 * FV = P × (1 + r)^n   (annual compounding)
 */
export function calcLumpSumFV(principal, annualReturn, years) {
  return principal * Math.pow(1 + annualReturn / 100, years)
}

/**
 * XIRR approximation for SIP returns
 * Uses Newton-Raphson method — standard approach
 */
export function calcXIRR(cashflows, dates) {
  let rate = 0.1
  for (let i = 0; i < 100; i++) {
    let f = 0, df = 0
    for (let j = 0; j < cashflows.length; j++) {
      const t = (dates[j] - dates[0]) / 365
      f += cashflows[j] / Math.pow(1 + rate, t)
      df -= t * cashflows[j] / Math.pow(1 + rate, t + 1)
    }
    const newRate = rate - f / df
    if (Math.abs(newRate - rate) < 1e-7) return newRate
    rate = newRate
  }
  return rate
}

/**
 * Real Rate of Return (adjusted for inflation)
 * Real Rate = ((1 + nominal) / (1 + inflation)) − 1
 * Fisher Equation
 */
export function calcRealReturn(nominalReturn, inflationRate) {
  return ((1 + nominalReturn / 100) / (1 + inflationRate / 100) - 1) * 100
}

/**
 * Rule of 72 — years to double money
 * Years = 72 / annual return rate
 */
export function ruleOf72(annualReturn) {
  if (annualReturn <= 0) return Infinity
  return 72 / annualReturn
}

/**
 * Purchasing Power — what ₹X today is worth in future
 * PP = Amount / (1 + inflationRate/100)^years
 */
export function calcPurchasingPower(amount, inflationRate, years) {
  return amount / Math.pow(1 + inflationRate / 100, years)
}

/**
 * EMI Formula (for home loan / education loan)
 * EMI = P × r × (1+r)^n / ((1+r)^n − 1)
 * where r = monthly interest rate, n = total months
 */
export function calcEMI(principal, annualRate, years) {
  const r = annualRate / 100 / 12
  const n = years * 12
  if (r === 0) return principal / n
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
}

/**
 * Retirement corpus needed using Safe Withdrawal Rate (4% rule)
 * Corpus = Annual Expenses × 25
 */
export function calcRetirementCorpus(monthlyExpenses, inflationRate, yearsToRetire) {
  const futureMonthlyExpense = monthlyExpenses * Math.pow(1 + inflationRate / 100, yearsToRetire)
  const annualExpense = futureMonthlyExpense * 12
  return annualExpense * 25 // 4% SWR
}

// ─── YEAR-BY-YEAR PROJECTION ──────────────────────────────────────────────────

/**
 * Generate detailed year-by-year SIP projection
 * Used for Recharts visualizations
 */
export function generateProjectionData(presentCost, inflationRate, annualReturn, years) {
  const fv = calcFutureGoalValue(presentCost, inflationRate, years)
  const sip = calcMonthlySIP(fv, annualReturn, years)
  const r = annualReturn / 100 / 12

  return Array.from({ length: years }, (_, i) => {
    const yr = i + 1
    const n = yr * 12
    const invested = Math.round(sip * n)
    const value = r === 0 ? invested : Math.round(sip * (((Math.pow(1 + r, n) - 1) / r) * (1 + r)))
    const gains = value - invested
    const goalAtYear = Math.round(calcFutureGoalValue(presentCost, inflationRate, yr))
    return { year: `Y${yr}`, invested, value, gains, goalCost: goalAtYear }
  })
}

/**
 * Compounding visual data — shows invested vs returns at each year
 */
export function generateCompoundingData(monthlySIP, annualReturn, years) {
  const r = annualReturn / 100 / 12
  return Array.from({ length: years }, (_, i) => {
    const yr = i + 1
    const n = yr * 12
    const invested = Math.round(monthlySIP * n)
    const value = r === 0 ? invested : Math.round(monthlySIP * (((Math.pow(1 + r, n) - 1) / r) * (1 + r)))
    return { year: `Y${yr}`, invested, gains: value - invested, total: value }
  })
}

/**
 * Compare: start now vs delay by N years
 */
export function compareEarlyVsLate(targetCorpus, annualReturn, years, delayYears) {
  const sipNow = calcMonthlySIP(targetCorpus, annualReturn, years)
  const sipLate = delayYears < years
    ? calcMonthlySIP(targetCorpus, annualReturn, years - delayYears)
    : Infinity
  return { sipNow, sipLate, extraMonthly: sipLate - sipNow, extraTotal: (sipLate - sipNow) * (years - delayYears) * 12 }
}

// ─── FORMATTERS ───────────────────────────────────────────────────────────────

export function formatINR(v) {
  v = Math.round(v)
  if (v >= 10_000_000) return `${(v / 10_000_000).toFixed(2)} Cr`
  if (v >= 100_000) return `${(v / 100_000).toFixed(2)} L`
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)} K`
  return v.toLocaleString('en-IN')
}

export function formatINRFull(v) {
  return Math.round(v).toLocaleString('en-IN')
}

export function formatPercent(v, decimals = 1) {
  return `${parseFloat(v).toFixed(decimals)}%`
}

/**
 * RETIREMENT CORPUS — Present Value of Annuity Formula (per hackathon brief)
 * Step 1: Inflate annual expenses to retirement year
 * Step 2: Corpus = retirementAnnualExpense × [(1 − (1+r)^−t) ÷ r]
 *   r = post-retirement annual return, t = retirement duration
 * Step 3: SIP = calcMonthlySIP(corpus, preRetirementReturn, yearsToRetire)
 */
export function calcRetirementPlan(currentAnnualExpense, inflationRate, yearsToRetire, postRetirementReturn, retirementDuration, preRetirementReturn) {
  const retirementAnnualExpense = currentAnnualExpense * Math.pow(1 + inflationRate / 100, yearsToRetire)
  const r = postRetirementReturn / 100
  const corpus = r === 0
    ? retirementAnnualExpense * retirementDuration
    : retirementAnnualExpense * ((1 - Math.pow(1 + r, -retirementDuration)) / r)
  const monthlySIP = calcMonthlySIP(corpus, preRetirementReturn, yearsToRetire)
  return { corpus, monthlySIP, retirementAnnualExpense }
}
