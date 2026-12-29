export interface AuditLogRoutes {
  destinations: string;
  accounts: string;
  businessVerification: string;
  masterData: string;
}

export type AuditFeedback = { tone: "warning" | "error"; text: string };
