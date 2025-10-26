// Basic heuristics-based fraud detector
// Returns a numeric fraudScore and array of flags.

function scoreReferralEvent({ referrer, refereeMeta, referralsByReferrerThisMonth, minCap = 5 }) {
  let score = 0;
  const flags = [];

  // same IP reuse (suspicious)
  if (referrer.ipAddresses && referrer.ipAddresses.includes(refereeMeta.ip)) {
    score += 40;
    flags.push("same_ip_as_referrer");
  }

  // same userAgent
  if (referrer.userAgents && referrer.userAgents.includes(refereeMeta.userAgent)) {
    score += 30;
    flags.push("same_userAgent_as_referrer");
  }

  // too many referrals this month
  if (referralsByReferrerThisMonth >= minCap) {
    score += 30;
    flags.push("high_referral_count_month");
  }

  // clamp
  if (score > 100) score = 100;

  return { score, flags };
}

module.exports = { scoreReferralEvent };
