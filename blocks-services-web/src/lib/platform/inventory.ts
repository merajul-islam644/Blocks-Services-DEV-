// Build-time snapshot of this project's Blocks Logic resources (functions,
// proxies, workflows, portal schedules). Gathered via the blocks CLI; the SDK
// has no read path for workflows/schedules, so pages render this inventory and
// label it as a snapshot. Regenerate + redeploy to refresh.

export type FunctionEntry = {
  id: string;
  name: string;
  status: string;
  version: number;
  description: string;
};

export type ProxyEntry = {
  itemId: string;
  slug: string;
  name: string;
  status: string;
  description: string;
};

export type WorkflowEntry = {
  id: string;
  name: string;
  isPublished: boolean;
  trigger: { type: string; cron?: string; humanized: string };
  chain: string[];
  description: string;
};

// Portal webhook schedule (logic scheduler / Blocks OS Schedules section).
// Metadata only — the signing secret never appears here and header values are
// limited to the public project key.
export type SchedulerEntry = {
  id: string;
  name: string;
  isActive: boolean;
  cron: string;
  timezone: string;
  method: string;
  endpoint: string;
  headerKeys: string[];
  payloadSummary: string;
  description: string;
};

export type PlatformInventory = {
  generatedAt: string;
  note: string;
  functions: FunctionEntry[];
  proxies: ProxyEntry[];
  workflows: WorkflowEntry[];
  schedules: SchedulerEntry[];
  secrets: SecretEntry[];
  captchaConfigs: CaptchaEntry[];
  activeCaptchaForLogin: string | null;
  channels: ChannelEntry[];
  oidcClients: OidcClientEntry[];
  releases: ReleaseEntry[];
  storageProviders: StorageProviderEntry[];
  dataSchemas: DataSchemaEntry[];
};

// ---------- OS / platform-operations metadata (CLI-gathered, values-free) ----------

export type CaptchaEntry = {
  id: string;
  provider: string;
  siteKey: string;
  generator: string;
  enabled: boolean;
};

export type ChannelEntry = {
  name: string;
  description: string;
  persisted: boolean;
  disabled: boolean;
  builtIn: boolean;
};

export type OidcClientEntry = {
  clientId: string;
  clientName: string;
  clientType: string;
  redirectUris: string[];
  requireMfa: boolean;
  isAutoRedirect: boolean;
  requirePkce: boolean;
  isActive: boolean;
};

export type ReleaseEntry = {
  repo: string;
  branch: string;
  deployedUrl: string;
  lastDeployment: string;
  lastStatus: string;
  recentBuilds: { id: string; date: string; status: string }[];
};

export type StorageProviderEntry = {
  name: string;
  strategy: string;
  connectionStringStatus: string;
};

export type DataSchemaEntry = {
  name: string;
  collection: string;
  fields: string[];
};

// Metadata only — names, types, descriptions. Values are never readable by any
// surface (CLI, SDK, app), so nothing sensitive can land in this snapshot.
export type SecretEntry = {
  secretId: string;
  name: string;
  description: string;
  type: string;
  status: string;
  tags: string[];
  createdDate: string;
  lastRotatedDate?: string;
};

export const platformInventory: PlatformInventory = {
  generatedAt: "2026-11-29T04:00:00Z",
  note: "Build-time snapshot of this project's Blocks Logic resources, gathered via the blocks CLI.",
  functions: [
    {
      id: "a21deb8f-0461-4cb0-95e0-af78a2ce2ae3",
      name: "price-calculator",
      status: "Live",
      version: 1,
      description: "Computes a quoted total: tiered discount, VAT, grand total. Sync, token-auth."
    }
  ],
  proxies: [
    {
      itemId: "9750aa4c50f946eeaf9c0963a3f353ac",
      slug: "open-meteo",
      name: "open-meteo",
      status: "Enabled",
      description: "Open-Meteo weather API passthrough. GET forecast route; retry + circuit breaker; no upstream key needed."
    }
  ],
  workflows: [
    {
      id: "198ac8695cf94a1dba663a9eb394ff13",
      name: "daily-status-mail",
      isPublished: true,
      trigger: {
        type: "schedule",
        cron: "0 8 * * *",
        humanized: "Every day at 08:00 (server time)"
      },
      chain: [
        "schedule 0 8 * * *",
        "code: build the daily summary (date, project, status)",
        "sendMail: daily-status template → project user"
      ],
      description: "Emails a daily status summary via the Mail service using the daily-status template."
    },
    {
      id: "4fb56db2d9c6492a87f34dbfd0360ac4",
      name: "daily-quote-mail",
      isPublished: true,
      trigger: {
        type: "schedule",
        cron: "30 8 * * *",
        humanized: "Every day at 08:30 (server time)"
      },
      chain: [
        "schedule 30 8 * * *",
        "code: build a sample quote request (POST envelope for the function trigger)",
        "function: price-calculator → subtotal, tiered discount, VAT, grand total",
        "sendMail: daily-status template → project user (quote figures in the summary)"
      ],
      description: "Daily sample quote: calls the price-calculator function through a workflow function step and emails the computed total."
    }
  ],
  schedules: [
    {
      id: "c2e480a1-4d2b-4cc4-8b4a-89332035714f",
      name: "daily-quote",
      isActive: true,
      cron: "30 8 * * *",
      timezone: "UTC",
      method: "POST",
      endpoint: "https://api.seliseblocks.com/logic/v4/fn/a21deb8f-0461-4cb0-95e0-af78a2ce2ae3",
      headerKeys: ["x-blocks-key"],
      payloadSummary: "3 sample line items (EUR, 19% VAT) — subtotal €1180 → 10% discount → grand total €1263.78",
      description: "Portal scheduler: daily webhook POST to the public price-calculator function (v2, Public trigger). Runs visible on the Functions page and Monitor. The quote mail continues via the daily-quote-mail workflow."
    }
  ],
  secrets: [
    {
      secretId: "4a57402c4bc94e13b568199630855b6a",
      name: "captcha",
      description: "reCAPTCHA configuration for the hosted login (see checklist 10)",
      type: "service",
      status: "active",
      tags: [],
      createdDate: "2026-11-27T01:56:25Z"
    },
    {
      secretId: "3be42cdba4a54c8cad2b53fafbaece54",
      name: "repo-1feb3294-7b96-49b8-a39f-3904aa216d9c",
      description: "Deploy key for merajul-islam644/Blocks-Services (Blocks Release repo binding)",
      type: "service",
      status: "active",
      tags: [],
      createdDate: "2026-11-26T08:24:45Z"
    },
    {
      secretId: "bc966850e81f49bbab4caa032172e89b",
      name: "oidc-client-secret",
      description: "OIDC client Testing Logic: client secret",
      type: "service",
      status: "active",
      tags: [],
      createdDate: "2026-11-26T07:22:32Z"
    },
    {
      secretId: "ddf1a647b35b494cb8ab279c87cf9701",
      name: "storage-Default-ConnectionString",
      description: "Storage configuration Default: connection string",
      type: "service",
      status: "active",
      tags: [],
      createdDate: "2026-11-26T06:54:32Z"
    },
    {
      secretId: "e07c8657841e484fa09e291a703a0228",
      name: "data-source",
      description: "Data Gateway data-source credentials",
      type: "service",
      status: "active",
      tags: ["data"],
      createdDate: "2026-11-26T06:54:32Z"
    },
    {
      secretId: "6bb4da61dd1f41d5abbf2ca630314c87",
      name: "mail-password",
      description: "Mailbox password for the Default mail configuration",
      type: "service",
      status: "active",
      tags: [],
      createdDate: "2026-11-26T06:54:31Z"
    }
  ],
  captchaConfigs: [
    {
      id: "6b08e349c062ff87bc9d6e85",
      provider: "recaptcha",
      siteKey: "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI",
      generator: "EasyCaptchaGenerator",
      enabled: true
    }
  ],
  activeCaptchaForLogin: "6b08e349c062ff87bc9d6e85",
  channels: [
    { name: "app-announcement", description: "Custom in-app announcement channel (this project). Consumed by the topbar bell's demo send.", persisted: true, disabled: false, builtIn: false },
    { name: "data-record-changed", description: "A data record was created, changed or deleted. Sent only to receivers a project admin sets; nobody by default.", persisted: false, disabled: false, builtIn: true },
    { name: "data-bulk-change-progress", description: "Progress of a bulk insert, update or delete. Sent to the user who started it (live-only).", persisted: false, disabled: false, builtIn: true },
    { name: "data-storage-object-shared", description: "A stored file or folder was shared with a user, or that access was removed. Sent to the affected user.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-account-locked", description: "The account was locked (e.g. after too many failed sign-ins). Sent to the account owner.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-account-unlocked", description: "The account was unlocked. Sent to the account owner.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-invitation-mail-failed", description: "An invitation or activation mail could not be delivered. Sent to the admin who sent the invitation.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-mfa-changed", description: "A second sign-in factor was added or removed, or enrolment failed. Sent to the account owner.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-new-login", description: "A sign-in from a new device, or after failed attempts. Sent to the account owner.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-organization-setup-finished", description: "Setting up a new organization finished or failed. Sent to the organization creator.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-password-changed", description: "The account password was changed or reset. Sent to the account owner.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-session-revoked", description: "Someone else ended one of the user's sessions. Sent to the session owner.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-user-activated", description: "An admin activated a user account. Sent to that user.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-user-deactivated", description: "An admin deactivated a user account, which ends its sessions. Sent to that user.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-user-roles-changed", description: "A user's roles were changed by an admin. Sent to that user.", persisted: true, disabled: false, builtIn: true },
    { name: "iam-user-updated", description: "An administrator changed this user's profile. Payload lists changed field names only.", persisted: true, disabled: false, builtIn: true },
    { name: "logic-mail-send-failed", description: "An outgoing mail was not sent. Sent to the tenant admins.", persisted: true, disabled: false, builtIn: true }
  ],
  oidcClients: [
    {
      clientId: "b7b83074-93e0-4e01-8a6e-5bcb94eb7e87",
      clientName: "Testing Logic",
      clientType: "public",
      redirectUris: [
        "https://dbvqhk.slsblx.com/login/callback",
        "https://dbvqhk.slsblx.com:5173/login/callback",
        "https://dbvqhk-etzbr.slsblx.com/login/callback"
      ],
      requireMfa: false,
      isAutoRedirect: true,
      requirePkce: true,
      isActive: true
    }
  ],
  releases: [
    {
      repo: "merajul-islam644/Blocks-Services",
      branch: "dev",
      deployedUrl: "https://dbvqhk-etzbr.slsblx.com",
      lastDeployment: "2026-11-26T10:14:49Z",
      lastStatus: "Succeeded",
      recentBuilds: [
        { id: "4c3de705-94eb-4562-bffc-07f7c213a4d4", date: "2026-11-26T10:14:49Z", status: "Succeeded" },
        { id: "79272143-0326-4d3d-9878-952258db2ff4", date: "2026-11-26T10:07:43Z", status: "Succeeded" }
      ]
    }
  ],
  storageProviders: [
    {
      name: "Default",
      strategy: "Azure",
      connectionStringStatus: "active"
    }
  ],
  dataSchemas: [
    { name: "ChecklistItem", collection: "checklist items for the Records console", fields: ["title", "area", "done", "position"] },
    { name: "ServiceNote", collection: "service notes for the Records console", fields: ["service", "severity", "message"] },
    { name: "ProfilePicture", collection: "profile picture references (userId → fileId)", fields: ["userId", "fileId"] }
  ]
};
