type AnalyticsEvent =
  | "landing_yes"
  | "consent_given"
  | "pull_ok"
  | "gaps_count"
  | `gap_filled_${string}`
  | "checks_ok"
  | "review_approve"
  | "otp_verified"
  | "success"

export function analytics(event: AnalyticsEvent, data?: Record<string, any>) {
  // Mock analytics - in production would send to actual analytics service
  console.log(`[Analytics] ${event}`, data)

  // Store in sessionStorage for demo purposes
  const events = JSON.parse(sessionStorage.getItem("analytics") || "[]")
  events.push({ event, data, timestamp: Date.now() })
  sessionStorage.setItem("analytics", JSON.stringify(events))
}
