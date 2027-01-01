const STORAGE_KEY = "bizuply_selected_plan";

export const SIGNUP_PLANS = ["monthly", "yearly", "crm_only", "whatsapp_api"] as const;
export type SignupPlan = (typeof SIGNUP_PLANS)[number];

export function parseSignupPlan(value: string | null | undefined): SignupPlan | null {
  if (value === "monthly" || value === "yearly" || value === "crm_only" || value === "whatsapp_api") {
    return value;
  }
  return null;
}

export function rememberSelectedPlan(plan: string | null | undefined) {
  const parsed = parseSignupPlan(plan);
  if (!parsed) return;
  try {
    sessionStorage.setItem(STORAGE_KEY, parsed);
  } catch {
    /* ignore */
  }
}

export function readSelectedPlan(value?: string | null): SignupPlan | null {
  const fromQuery = parseSignupPlan(value);
  if (fromQuery) {
    rememberSelectedPlan(fromQuery);
    return fromQuery;
  }
  try {
    return parseSignupPlan(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function clearSelectedPlan() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export function userAlreadyHasPlan(
  user: { subscriptionPlan?: string | null; hasPaid?: boolean | null } | null | undefined,
  plan: SignupPlan
) {
  return user?.hasPaid === true && String(user?.subscriptionPlan || "") === plan;
}
