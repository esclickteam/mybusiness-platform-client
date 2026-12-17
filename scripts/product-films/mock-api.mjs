/**
 * Local demo API for product films. Never proxies to production.
 * All records are fictional Northwind Studio data.
 */
import http from "node:http";
import { localize, localeOf } from "./demo-copy.mjs";

const BIZ = "biz-northwind";

const leads = [
  {
    _id: "lead-noa",
    name: "Emma Brooks",
    fullName: "Emma Brooks",
    phone: "+972500000101",
    email: "emma.brooks@northwind.example",
    status: "new",
    stageKey: "new",
    source: "Meta",
    provider: "meta",
    campaignName: "Spring consult",
    message: "Looking for a brand consultation next week.",
    openTaskCount: 0,
    createdAt: "2026-11-20T09:12:00.000Z",
    updatedAt: "2026-11-20T09:12:00.000Z",
  },
  {
    _id: "lead-daniel",
    name: "James Carter",
    fullName: "James Carter",
    phone: "+972500000102",
    email: "james.carter@northwind.example",
    status: "contacted",
    stageKey: "contacted",
    source: "Website",
    provider: "site",
    campaignName: "Website form",
    message: "Asked for a site brief.",
    openTaskCount: 1,
    createdAt: "2026-11-18T11:00:00.000Z",
    updatedAt: "2026-11-21T08:00:00.000Z",
  },
  {
    _id: "lead-maya",
    name: "Olivia Bennett",
    fullName: "Olivia Bennett",
    phone: "+972500000103",
    email: "olivia.bennett@northwind.example",
    status: "interested",
    stageKey: "interested",
    source: "Google",
    provider: "google",
    campaignName: "Search leads",
    message: "Comparing business plans.",
    openTaskCount: 0,
    createdAt: "2026-11-12T14:20:00.000Z",
    updatedAt: "2026-11-22T10:00:00.000Z",
  },
  {
    _id: "lead-yossi",
    name: "Michael Reed",
    fullName: "Michael Reed",
    phone: "+972500000104",
    email: "michael.reed@northwind.example",
    status: "Won",
    stageKey: "converted",
    source: "Meta",
    provider: "meta",
    campaignName: "Yearly renewal",
    message: "Renewed the yearly plan.",
    openTaskCount: 0,
    createdAt: "2026-10-02T08:00:00.000Z",
    updatedAt: "2026-11-01T08:00:00.000Z",
  },
];

const clients = [
  {
    _id: "client-noa",
    name: "Emma Brooks",
    fullName: "Emma Brooks",
    phone: "+972500000101",
    email: "emma.brooks@northwind.example",
    status: "active",
    source: "Meta",
    tags: ["branding"],
    createdAt: "2026-11-20T09:12:00.000Z",
  },
  {
    _id: "client-daniel",
    name: "James Carter",
    fullName: "James Carter",
    phone: "+972500000102",
    email: "james.carter@northwind.example",
    status: "active",
    source: "Website",
    tags: ["Website"],
    createdAt: "2026-11-18T11:00:00.000Z",
  },
];

const stages = [
  { key: "new", label: "New", order: 0, mapsToStatus: "new" },
  { key: "contacted", label: "Contacted", order: 1, mapsToStatus: "contacted" },
  { key: "interested", label: "Interested", order: 2, mapsToStatus: "interested" },
  { key: "converted", label: "Converted", order: 3, mapsToStatus: "won" },
  { key: "lost", label: "Lost", order: 4, mapsToStatus: "lost" },
  { key: "old", label: "Old lead", order: 5, mapsToStatus: "old" },
];

const tasks = [
  {
    _id: "task-1",
    title: "Call Emma after the briefing",
    leadId: "lead-noa",
    leadName: "Emma Brooks",
    status: "open",
    dueAt: "2026-11-26T08:30:00.000Z",
  },
];

function series(n, base) {
  const start = new Date("2026-11-03T00:00:00.000Z");
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    return { date: date.toISOString().slice(0, 10), value: base + ((i * 3) % 7) };
  });
}

function dashboard() {
  const points = series(7, 2);
  return {
    range: {
      startDate: "2026-11-03",
      endDate: "2026-11-09",
      comparisonStartDate: "2026-10-27",
      comparisonEndDate: "2026-11-02",
      resolution: "day",
    },
    customDomainConnected: true,
    website: {
      totalViews: 128,
      uniqueVisitors: 86,
      viewsChange: 12,
      uniqueVisitorsChange: 8,
      viewsSeries: points,
      topPages: [{ pageId: "home", pageSlug: "/", page: "Home", views: 64, change: 4 }],
      trafficSources: [{ source: "Meta", label: "Meta", visitors: 40, change: 6 }],
    },
    leads: {
      newCount: 7,
      untreatedCount: 3,
      change: 18,
      series: points,
      latest: leads.map((lead) => ({
        id: lead._id,
        name: lead.name,
        source: lead.source,
        status: lead.status,
        owner: "Demo Owner",
        createdAt: lead.createdAt,
      })),
    },
    appointments: {
      futureCount: 2,
      nextAppointment: {
        id: "appt-1",
        title: "Brand consult",
        clientName: "Emma Brooks",
        date: "2026-12-08",
        time: "10:30",
        status: "confirmed",
      },
      change: 10,
      series: points,
      upcoming: [
        {
          id: "appt-1",
          title: "Brand consult",
          clientName: "Emma Brooks",
          date: "2026-12-08",
          time: "10:30",
          status: "confirmed",
        },
      ],
    },
    collaborations: {
      totalInPeriod: 1,
      newInPeriod: 1,
      change: 0,
      series: points.map((point) => ({ ...point, value: 0 })),
      overview: {
        activeCollaborations: 1,
        incomingReferrals: 0,
        outgoingReferrals: 1,
        pendingRequests: 0,
      },
    },
    reviews: {
      newCount: 1,
      totalCount: 12,
      averageRating: 4.9,
      periodAverageRating: 5,
      change: 0,
      series: points.map((point) => ({ ...point, value: 5 })),
    },
    performance: {
      metric: "leads",
      current: points,
      previous: points.map((point) => ({ ...point, value: Math.max(0, point.value - 1) })),
    },
    recommendations: [
      {
        recommendationId: "untreated",
        title: "Untreated leads",
        message: "3 new leads are waiting in CRM.",
        tone: "urgent",
      },
    ],
  };
}

const user = {
  _id: "user-demo",
  userId: "user-demo",
  name: "Demo Owner",
  email: "demo@northwind.example",
  role: "business",
  businessId: BIZ,
  businessName: "Northwind Studio",
  hasAccess: true,
  paymentStatus: "active",
  subscriptionPlan: "business",
  subscriptionStart: "2026-01-01T00:00:00.000Z",
  subscriptionEnd: "2027-01-01T00:00:00.000Z",
  status: "active",
  language: "en",
  automationsAccessible: true,
  isShowcaseDemo: true,
  enabledModules: ["dashboard", "crm", "automations", "whatsapp", "meta-campaigns", "website", "billing"],
  features: { whatsapp: true, appointments: true, campaigns: true, website: true },
};

function token() {
  const b = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30;
  return `${b({ alg: "none", typ: "JWT" })}.${b({
    sub: user._id,
    role: "business",
    businessId: BIZ,
    exp,
  })}.demo`;
}

function send(res, status, body, type = "application/json") {
  const localized = typeof body === "string" ? body : localize(body, res.locale || "en");
  const payload = typeof localized === "string" ? localized : JSON.stringify(localized);
  res.writeHead(status, {
    "content-type": type,
    "access-control-allow-origin": "http://127.0.0.1:3000",
    "access-control-allow-credentials": "true",
    "cache-control": "no-store",
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({ raw });
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "http://127.0.0.1:3000",
      "access-control-allow-credentials": "true",
      "access-control-allow-headers": "authorization,content-type,x-business-id,x-demo-locale",
      "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    });
    res.end();
    return;
  }

  const body = ["POST", "PUT", "PATCH"].includes(req.method || "") ? await readBody(req) : {};
  res.locale = localeOf(req.headers["x-demo-locale"] || req.headers["accept-language"]);
  console.log(`${req.method} ${path} ${res.locale}`);

  if (path === "/api/auth/me" || path === "/api/auth/refresh-token" || path === "/api/auth/extend-access") {
    send(res, 200, path.endsWith("/me") ? user : { accessToken: token(), user });
    return;
  }
  if (path === "/api/analytics/dashboard") {
    send(res, 200, dashboard());
    return;
  }
  if (path === `/api/business/${BIZ}/stats`) {
    send(res, 200, {
      businessName: "Northwind Studio",
      appointments_count: 2,
      messages_count: 4,
      views_count: 128,
      requests_count: 7,
      reviews_count: 12,
      notifications_count: 1,
      collaborations_count: 1,
      clients_count: clients.length,
      crm_clients_count: clients.length,
    });
    return;
  }
  if (path.startsWith("/api/appointments")) {
    send(res, 200, [
      {
        _id: "appt-1",
        title: "Brand consult",
        clientName: "Emma Brooks",
        clientSnapshot: { name: "Emma Brooks", phone: "+972500000101" },
        date: "2026-12-08",
        time: "10:30",
        status: "confirmed",
        serviceName: "Brand consult",
      },
    ]);
    return;
  }
  if (path.startsWith("/api/crm-clients")) {
    send(res, 200, clients);
    return;
  }
  if (path === "/api/crm/workspace/settings") {
    send(res, 200, { success: true, stages, pipelineStages: stages, leadCustomFields: [], fields: [], currency: "USD" });
    return;
  }
  if (path === "/api/crm/workspace/deals") {
    send(res, 200, { success: true, deals: [] });
    return;
  }
  const leadRecord = path.match(/^\/api\/crm\/leads\/([^/]+)$/);
  if (leadRecord && req.method === "GET") {
    const lead = leads.find((item) => item._id === leadRecord[1]) || null;
    send(res, 200, { success: true, lead });
    return;
  }
  const leadStatus = path.match(/^\/api\/crm\/leads\/([^/]+)\/status$/);
  if (leadStatus && req.method === "PATCH") {
    const lead = leads.find((item) => item._id === leadStatus[1]);
    if (lead && body.status) {
      lead.status = body.status;
      lead.stageKey = body.status;
      lead.updatedAt = new Date().toISOString();
    }
    send(res, 200, { success: true, lead });
    return;
  }
  const leadActivity = path.match(/^\/api\/crm\/leads\/([^/]+)\/activities$/);
  if (leadActivity && req.method === "POST") {
    send(res, 200, { success: true, activity: { _id: "act-1", type: body.type || "note", text: body.text || "", at: new Date().toISOString() } });
    return;
  }
  const clientItem = path.match(/^\/api\/crm-clients\/item\/([^/]+)$/);
  if (clientItem) {
    const client = clients.find((item) => item._id === clientItem[1]) || null;
    send(res, 200, client || {});
    return;
  }
  if (path === "/api/crm/workspace/agents") {
    send(res, 200, { success: true, agents: [{ _id: "user-demo", name: "Demo Owner", email: user.email, role: "owner" }] });
    return;
  }
  if (path === "/api/crm/workspace/views") {
    send(res, 200, { success: true, views: [] });
    return;
  }
  if (path === "/api/crm/workspace/funnel") {
    send(res, 200, {
      success: true,
      funnel: stages.map((stage) => ({
        key: stage.key,
        label: stage.label,
        count: leads.filter((lead) => lead.stageKey === stage.key).length,
        amount: 0,
      })),
    });
    return;
  }
  if (path === "/api/crm/workspace/tasks") {
    send(res, 200, { success: true, tasks });
    return;
  }
  if (path === "/api/crm/workspace/leads/duplicates") {
    send(res, 200, { success: true, duplicates: [] });
    return;
  }
  if (path === "/api/crm/workspace/leads") {
    const status = url.searchParams.get("status");
    const rows = status && status !== "all" ? leads.filter((lead) => lead.status === status) : leads;
    send(res, 200, { success: true, leads: rows, page: 1, limit: 50, total: rows.length, hasMore: false });
    return;
  }
  const leadPatch = path.match(/^\/api\/crm\/workspace\/leads\/([^/]+)$/);
  if (leadPatch && req.method === "PATCH") {
    const lead = leads.find((item) => item._id === leadPatch[1]);
    if (lead) Object.assign(lead, body, { updatedAt: new Date().toISOString() });
    send(res, 200, { success: true, lead });
    return;
  }
  const timeline = path.match(/^\/api\/crm\/workspace\/leads\/([^/]+)\/timeline$/);
  if (timeline) {
    send(res, 200, {
      success: true,
      events: [
        { _id: "ev-1", type: "created", text: "Lead arrived from Meta Lead Ads", at: "2026-11-20T09:12:00.000Z" },
      ],
    });
    return;
  }
  if (path === "/api/chat/unread-count") {
    send(res, 200, { count: 0, unread: 0 });
    return;
  }
  if (path === "/api/business/my/services" || path === "/api/services") {
    send(res, 200, {
      services: [
        { _id: "svc-consult", name: "Brand consult", description: "A 45 minute working session.", duration: 45, price: 180, active: true, currency: "USD" },
        { _id: "svc-site", name: "Website brief", description: "Scope, pages, and the form that opens a lead.", duration: 60, price: 240, active: true, currency: "USD" },
      ],
    });
    return;
  }
  if (path === "/api/crm/workspace/reports") {
    const days = series(14, 1);
    send(res, 200, {
      success: true,
      metrics: {
        totals: { leads: 7, newLeads: 3, inProgress: 2, activeClients: 2, closed: 1, conversionRate: 25, dealSum: 420, revenue: 180, meetings: 2, openTasks: 1 },
        previous: { leads: 5, newLeads: 2, inProgress: 2, closed: 1, conversionRate: 20, dealSum: 300, revenue: 120 },
        series: days.map((point) => ({ date: point.date, leads: point.value, revenue: point.value * 40 })),
        byStatus: { new: 1, contacted: 1, interested: 1, won: 1 },
        bySource: { meta: 2, website: 1, google: 1 },
      },
    });
    return;
  }
  if (path === "/api/whatsapp/status" || path === "/api/whatsapp/connection/staging" || path === "/api/whatsapp/overview") {
    const connection = {
      success: true,
      connected: true,
      readyToSend: true,
      status: "connected",
      phoneNumberId: "demo-phone",
      wabaId: "demo-waba",
      wabaName: "Northwind Studio",
      displayPhoneNumber: "+972 50-000-0100",
      verifiedName: "Northwind Studio",
      nameStatus: "APPROVED",
      qualityRating: "GREEN",
      messagingLimitTier: "TIER_1K",
      readiness: "ready",
      lastMetaSyncAt: "2026-11-24T09:00:00.000Z",
      isPlatformManagedConnection: true,
    };
    send(res, 200, path.endsWith("/overview")
      ? { success: true, connection, stats: { templates: 2, lists: 1, campaigns: 0, automations: 1, activeAutomations: 1, sentLast7Days: 4 }, recentLogs: [] }
      : connection);
    return;
  }
  if (path === "/api/whatsapp/conversations") {
    send(res, 200, {
      conversations: [
        {
          phone: "+972500000101",
          recipientName: "Emma Brooks",
          lastBody: "Can we meet next week?",
          lastMessageAt: "2026-11-24T09:40:00.000Z",
          lastDirection: "inbound",
          lastStatus: "received",
          leadId: "lead-noa",
        },
        {
          phone: "+972500000102",
          recipientName: "James Carter",
          lastBody: "Thanks, the brief is clear.",
          lastMessageAt: "2026-11-23T16:10:00.000Z",
          lastDirection: "inbound",
          lastStatus: "read",
          leadId: "lead-daniel",
        },
      ],
    });
    return;
  }
  if (path.startsWith("/api/whatsapp/conversations/") && req.method === "GET") {
    send(res, 200, {
      messages: [
        {
          _id: "m1",
          direction: "inbound",
          body: "Can we meet next week?",
          recipientPhone: "+972500000101",
          createdAt: "2026-11-24T09:40:00.000Z",
          status: "received",
        },
      ],
    });
    return;
  }
  if (path.endsWith("/reply")) {
    send(res, 200, {
      success: true,
      demoSafe: true,
      dryRun: true,
      liveDispatch: false,
      log: {
        _id: "m2",
        direction: "outbound",
        body: body.body || "",
        recipientPhone: "+972500000101",
        status: "saved",
        createdAt: new Date().toISOString(),
      },
    });
    return;
  }
  if (path.startsWith("/api/meta-campaigns")) {
    const metrics = { spend: 120, leads: 7, clicks: 180, linkClicks: 96, impressions: 4200, ctr: 4.2, cpc: 0.67, costPerLead: 17.1, roas: 3.2, reach: 3100, insightsAvailable: true };
    const campaign = {
      id: "cmp-1",
      name: "Spring consult",
      status: "ACTIVE",
      effectiveStatus: "ACTIVE",
      objective: "OUTCOME_LEADS",
      dailyBudget: 40,
      lifetimeBudget: 0,
      metrics,
    };
    const paused = { ...campaign, id: "cmp-2", name: "Website form", status: "PAUSED", effectiveStatus: "PAUSED", metrics: { ...metrics, spend: 40, leads: 2, impressions: 1100, clicks: 44 } };
    const points = series(7, 2).map((point) => ({ date: point.date, leads: point.value, spend: point.value * 18, clicks: point.value * 8, impressions: point.value * 400 }));
    const connection = {
      connected: true,
      isConnected: true,
      demoData: true,
      adAccounts: [{ id: "act_demo", name: "Northwind Studio Ads", currency: "USD" }],
      selectedAdAccount: { id: "act_demo", name: "Northwind Studio Ads", currency: "USD" },
      pages: [{ pageId: "page-demo", pageName: "Northwind Studio" }],
      selectedPage: { pageId: "page-demo", pageName: "Northwind Studio" },
      lastSyncAt: "2026-11-24T09:00:00.000Z",
    };
    send(res, 200, {
      success: true,
      demoData: true,
      currency: "USD",
      connection,
      kpis: { roas: 3.2, costPerLead: 17.1, leads: 9, spend: 160, clicks: 224, impressions: 5300, reach: 3900, ctr: 4.2, cpc: 0.71 },
      series: points,
      campaigns: [campaign, paused],
      insights: [],
    });
    return;
  }
  if (path.startsWith("/api/site-builder/sites")) {
    send(res, 200, {
      sites: [
        {
          _id: "site-1",
          name: "Northwind Studio",
          slug: "northwind",
          published: true,
          status: "published",
          templateName: "Aeline",
          publicUrl: "https://northwind.example",
          updatedAt: "2026-12-01T10:00:00.000Z",
          domain: { domain: "northwind.example", slug: "northwind", published: true, provisioningStatus: "connected" },
        },
      ],
    });
    return;
  }
  if (path.includes("automation") || path.includes("workflow")) {
    const workflow = {
      _id: "auto-1",
      businessId: BIZ,
      name: "Interested lead gets a follow-up task",
      description: "When a lead becomes Interested and has a phone number, create the next task.",
      enabled: true,
      status: "active",
      nodes: [
        { id: "n1", type: "trigger", position: { x: 80, y: 80 }, data: { label: "Lead status changes", status: "interested" } },
        { id: "n2", type: "condition", position: { x: 320, y: 80 }, data: { label: "Phone number is present" } },
        { id: "n3", type: "action", position: { x: 560, y: 80 }, data: { label: "Create follow-up task" } },
      ],
      edges: [
        { id: "e1", source: "n1", target: "n2" },
        { id: "e2", source: "n2", target: "n3" },
      ],
      stats: { runs: 4, success: 4, failed: 0 },
      lastRunAt: "2026-11-22T10:02:00.000Z",
      lastExecution: { status: "success", executionId: "run-1", completedAt: "2026-11-22T10:02:00.000Z" },
    };
    send(res, 200, {
      success: true,
      workflow,
      workflows: [workflow],
      stats: { total: 1, active: 1, paused: 0, draft: 0, archived: 0, runsLast30Days: 4, successLast30Days: 4, failedLast30Days: 0 },
      runs: [{ _id: "run-1", executionId: "run-1", workflowId: "auto-1", status: "success", createdAt: "2026-11-22T10:02:00.000Z" }],
      executions: [{ _id: "run-1", executionId: "run-1", workflowId: "auto-1", status: "success", eventType: "lead.status", createdAt: "2026-11-22T10:02:00.000Z" }],
    });
    return;
  }
  if (req.method === "GET") {
    send(res, 200, { success: true, items: [], data: [] });
    return;
  }
  send(res, 200, { success: true, ...body });
});

server.listen(5099, "127.0.0.1", () => {
  console.log("demo api on http://127.0.0.1:5099");
});
