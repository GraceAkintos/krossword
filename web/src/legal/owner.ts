// Details only the owner can provide. They're deliberately empty rather than invented; the app
// shows "to be added before launch" until they're filled in. See docs/RELEASE-CHECKLIST.md.
export const OWNER = {
  // The person or business that publishes Krossworld!
  publisher: null as string | null,
  // A monitored contact address for support, privacy and legal requests
  contactEmail: null as string | null,
  // Country/state whose law governs the Terms (needs an attorney's input)
  governingLaw: null as string | null,
  // Whether CloudFront/S3 access logging is switched on for the live site (owner to confirm in AWS)
  hostingLogsEnabled: null as boolean | null,
}

export const POLICY_LAST_UPDATED = '27 December 2026'

export function ownerText(value: string | null, label: string): string {
  return value ?? `[${label}: to be added before launch]`
}
