// Shared form validation — one set of messages, used by every form that
// creates or edits the same record, so the inline form on /applications,
// /applications/new and the edit page can never disagree. Each validator
// returns a map of field name -> message; an empty map means valid.
// All money fields are ETB, all rates are annual percent.
export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

export interface ApplicationInput {
  applicantName: string;
  phone: string;
  email: string;
  monthlyIncome: number;
  requestedAmount: number;
  downPayment: number;
  propertyValue: number;
  termYears: number;
  annualRatePct: number;
  graceYears?: number;
}

export function validateApplicationInput(f: ApplicationInput): FieldErrors {
  const errors: FieldErrors = {};
  if (f.applicantName.trim().length < 2)
    errors.applicantName = "Promoter / applicant name is required (at least 2 characters).";
  if (f.phone.trim().length < 7)
    errors.phone = "Phone number is required (at least 7 characters).";
  if (f.email.trim().length > 0 && !EMAIL_RE.test(f.email.trim()))
    errors.email = "Enter a valid email address, e.g. name@example.et — or leave it blank.";
  if (!isFiniteNumber(f.monthlyIncome) || f.monthlyIncome <= 0)
    errors.monthlyIncome = "Monthly income must be more than ETB 0.";
  if (!isFiniteNumber(f.requestedAmount) || f.requestedAmount <= 0)
    errors.requestedAmount = "Requested amount must be more than ETB 0.";
  if (!isFiniteNumber(f.propertyValue) || f.propertyValue <= 0)
    errors.propertyValue = "Total project cost must be more than ETB 0.";
  if (!isFiniteNumber(f.downPayment) || f.downPayment < 0)
    errors.downPayment = "Equity / down payment cannot be negative.";
  else if (
    isFiniteNumber(f.propertyValue) &&
    f.propertyValue > 0 &&
    f.downPayment >= f.propertyValue
  )
    errors.downPayment = "Equity must be less than the total project cost — otherwise there is nothing to borrow.";
  if (
    isFiniteNumber(f.requestedAmount) &&
    isFiniteNumber(f.propertyValue) &&
    f.propertyValue > 0 &&
    f.requestedAmount > f.propertyValue
  )
    errors.requestedAmount = "Requested amount cannot exceed the total project cost.";
  if (!Number.isInteger(f.termYears) || f.termYears < 1 || f.termYears > 20)
    errors.termYears = "Term must be a whole number of years between 1 and 20.";
  if (!isFiniteNumber(f.annualRatePct) || f.annualRatePct < 0 || f.annualRatePct > 30)
    errors.annualRatePct = "Annual rate must be between 0% and 30%.";
  if (f.graceYears !== undefined) {
    if (!Number.isInteger(f.graceYears) || f.graceYears < 0)
      errors.graceYears = "Grace period must be 0 or more whole years.";
    else if (Number.isInteger(f.termYears) && f.graceYears >= f.termYears)
      // Whole-year grace, capped at term − 1 year: at least the last
      // month of the term must repay principal (the backend caps grace
      // at term − 1 month, so a grace period as long as the term would
      // leave the balance untouched forever).
      errors.graceYears = `Grace period must be shorter than the term — at most ${f.termYears - 1} year${f.termYears - 1 === 1 ? "" : "s"} for a ${f.termYears}-year term — so at least the last month repays principal.`;
  }
  return errors;
}

export interface ProductInput {
  name: string;
  minRatePct: number;
  maxRatePct: number;
  maxLtvPct: number;
  maxTermYears: number;
  minMonthlyIncome: number;
  maxAmount: number;
  equityPct: number;
}

export function validateProductInput(f: ProductInput): FieldErrors {
  const errors: FieldErrors = {};
  if (f.name.trim().length < 2)
    errors.name = "Product name is required (at least 2 characters).";
  if (!isFiniteNumber(f.minRatePct) || f.minRatePct < 0 || f.minRatePct > 30)
    errors.minRatePct = "Minimum rate must be between 0% and 30%.";
  if (!isFiniteNumber(f.maxRatePct) || f.maxRatePct < 0 || f.maxRatePct > 30)
    errors.maxRatePct = "Maximum rate must be between 0% and 30%.";
  else if (isFiniteNumber(f.minRatePct) && f.maxRatePct < f.minRatePct)
    errors.maxRatePct = "Maximum rate cannot be below the minimum rate.";
  if (!isFiniteNumber(f.maxLtvPct) || f.maxLtvPct <= 0 || f.maxLtvPct > 100)
    errors.maxLtvPct = "Max LTV must be between 1% and 100%.";
  if (!Number.isInteger(f.maxTermYears) || f.maxTermYears < 1 || f.maxTermYears > 30)
    errors.maxTermYears = "Max term must be a whole number of years between 1 and 30.";
  if (!isFiniteNumber(f.minMonthlyIncome) || f.minMonthlyIncome < 0)
    errors.minMonthlyIncome = "Minimum monthly income cannot be negative.";
  if (!isFiniteNumber(f.maxAmount) || f.maxAmount <= 0)
    errors.maxAmount = "Max amount must be more than ETB 0.";
  if (!isFiniteNumber(f.equityPct) || f.equityPct < 0 || f.equityPct > 100)
    errors.equityPct = "Equity required must be between 0% and 100%.";
  return errors;
}

export interface AppraisalInput {
  estimatedValue: number;
  sizeSqm: number;
  valuationDate: string;
}

export function validateAppraisalInput(f: AppraisalInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!isFiniteNumber(f.estimatedValue) || f.estimatedValue <= 0)
    errors.estimatedValue = "Estimated value must be more than ETB 0.";
  if (!isFiniteNumber(f.sizeSqm) || f.sizeSqm <= 0)
    errors.sizeSqm = "Size must be more than 0 m².";
  if (!f.valuationDate) errors.valuationDate = "Valuation date is required.";
  else {
    const d = new Date(`${f.valuationDate}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) errors.valuationDate = "Valuation date is not a valid date.";
    else if (f.valuationDate > new Date().toISOString().slice(0, 10))
      errors.valuationDate = "Valuation date cannot be in the future.";
  }
  return errors;
}

export interface SettingsInput {
  maxLtvPct: number;
  maxTermYears: number;
  minMonthlyIncome: number;
  maxAffordabilityPct: number;
  defaultRatePct: number;
  usdRate: number;
}

export function validateSettingsInput(f: SettingsInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!isFiniteNumber(f.maxLtvPct) || f.maxLtvPct <= 0 || f.maxLtvPct > 100)
    errors.maxLtvPct = "Max LTV must be between 1% and 100%.";
  if (!Number.isInteger(f.maxTermYears) || f.maxTermYears < 1 || f.maxTermYears > 30)
    errors.maxTermYears = "Max term must be a whole number of years between 1 and 30.";
  if (!isFiniteNumber(f.minMonthlyIncome) || f.minMonthlyIncome < 0)
    errors.minMonthlyIncome = "Minimum monthly income cannot be negative.";
  if (!isFiniteNumber(f.maxAffordabilityPct) || f.maxAffordabilityPct <= 0 || f.maxAffordabilityPct > 100)
    errors.maxAffordabilityPct = "Max affordability must be between 1% and 100%.";
  if (!isFiniteNumber(f.defaultRatePct) || f.defaultRatePct < 0 || f.defaultRatePct > 30)
    errors.defaultRatePct = "Default rate must be between 0% and 30%.";
  if (!isFiniteNumber(f.usdRate) || f.usdRate <= 0)
    errors.usdRate = "USD rate must be more than 0 ETB per USD.";
  return errors;
}

export interface SizerInput {
  amount: number;
  downPayment: number;
  rate: number;
  years: number;
  extra: number;
  graceYears: number;
  propertyValue: number;
  monthlyIncome: number;
}

/** Non-blocking warnings for the calculator: the sizer never refuses an
 *  input, it explains what looks wrong so the officer can fix it. */
export function validateSizerInput(f: SizerInput): string[] {
  const warnings: string[] = [];
  if (!(f.amount > 0)) warnings.push("Loan amount must be more than ETB 0.");
  if (f.downPayment < 0) warnings.push("Down payment cannot be negative.");
  if (f.amount > 0 && f.downPayment >= f.amount)
    warnings.push("Down payment covers the whole loan amount, so the principal is ETB 0.");
  if (!(f.rate >= 0 && f.rate <= 30)) warnings.push("Annual rate should be between 0% and 30%.");
  if (!Number.isInteger(f.years) || f.years < 1 || f.years > 30)
    warnings.push("Term should be a whole number of years between 1 and 30.");
  if (f.extra < 0) warnings.push("Extra payment cannot be negative.");
  if (!Number.isInteger(f.graceYears) || f.graceYears < 0)
    warnings.push("Grace period should be 0 or more whole years.");
  else if (Number.isInteger(f.years) && f.graceYears >= f.years)
    // Same cap as the application form, as a warning (the sizer never
    // refuses an input): grace at most term − 1 year, so at least the
    // last month repays principal.
    warnings.push(`Grace period must be shorter than the term — at most ${f.years - 1} year${f.years - 1 === 1 ? "" : "s"} for a ${f.years}-year term — or the loan would never amortise.`);
  if (f.propertyValue > 0 && f.amount - f.downPayment > f.propertyValue)
    warnings.push("The loan exceeds the project value — check the amounts.");
  if (f.monthlyIncome <= 0) warnings.push("Enter a monthly income to check affordability.");
  return warnings;
}
