const LIVE_PAY = new Set(["active", "paid", "past_due"]);
const LIVE_SUB = new Set(["active", "past_due"]);
const DEAD_PAY = new Set(["expired", "canceled", "cancelled", "unpaid"]);
const DEAD_SUB = new Set(["canceled", "cancelled", "expired", "inactive", "unpaid"]);
const PLATFORM_PLANS = new Set(["monthly", "yearly", "earlybird", "crm_only", "website"]);

function str(value) {
  return String(value || "").trim().toLowerCase();
}

function asDate(value) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function isPendingActivation(user) {
  return str(user && user.status) === "pending_activation";
}

function isTrialActive(user, now = new Date()) {
  const trialEnds = asDate(user && user.trialEndsAt);
  return Boolean(trialEnds && trialEnds > now);
}

function inPaidPeriod(user, now = new Date()) {
  const start = asDate(user && user.subscriptionStart);
  const end = asDate(user && user.subscriptionEnd);
  const pay = str(user && user.paymentStatus);
  return Boolean(start && end && start <= now && now <= end && LIVE_PAY.has(pay));
}

function isDeadSubscription(user) {
  const pay = str(user && user.paymentStatus);
  const sub = str(user && user.subscriptionStatus);
  if (DEAD_SUB.has(sub)) return true;
  if (DEAD_PAY.has(pay) && user && user.hasPaid !== true) return true;
  return false;
}

export function isLivePlatformSubscription(user, now = new Date()) {
  if (!user || isDeadSubscription(user)) return false;
  const plan = str(user.subscriptionPlan);
  const pay = str(user.paymentStatus);
  const sub = str(user.subscriptionStatus);
  const provider = str(user.billingProvider);
  const flagged = user.hasPaid === true;
  const livePay = LIVE_PAY.has(pay);
  const liveSub = LIVE_SUB.has(sub);
  const platformPlan = !plan || PLATFORM_PLANS.has(plan);

  if (inPaidPeriod(user, now)) return true;
  if (flagged && (livePay || liveSub) && platformPlan) return true;
  if (provider === "paddle" && flagged && platformPlan && (liveSub || livePay || (!sub && flagged))) {
    return true;
  }
  return false;
}

export function computeSubscriptionAccess(user, now = new Date()) {
  const trial = isTrialActive(user, now);
  const pending = isPendingActivation(user);
  const live = isLivePlatformSubscription(user, now);
  const pay = str(user && user.paymentStatus);
  const sub = str(user && user.subscriptionStatus);
  const dead = isDeadSubscription(user);
  const flaggedPaid =
    !dead &&
    Boolean(live || (user && user.hasPaid === true) || pay === "paid" || pay === "active");
  const hasAccess = Boolean(trial || pending || live || flaggedPaid);
  let paymentStatus = pay || "pending";
  if (trial) paymentStatus = "trial";
  else if (live || flaggedPaid) {
    paymentStatus = pay === "past_due" || sub === "past_due" ? "past_due" : "active";
  }
  return {
    hasPaid: Boolean(flaggedPaid || live),
    isSubscriptionValid: Boolean(trial || live),
    hasAccess,
    paymentStatus,
  };
}

export function isPurchaseMarketingPath(path) {
  const raw = String(path || "").split(/[?#]/)[0];
  const stripped = raw.replace(/^\/(he|es|ar|pt-br)(?=\/|$)/i, "") || "/";
  return (
    stripped === "/pricing" ||
    stripped.startsWith("/pricing/") ||
    stripped === "/checkout" ||
    stripped.startsWith("/checkout/")
  );
}
