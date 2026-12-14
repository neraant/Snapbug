import { bugReportTable } from "@workspace/database/schema";
import type { UserRow } from "@workspace/database/seed/user";
import { BugReportSeverity } from "@workspace/validation/modules/bug-report/consts/bug-report-severity.const";
import { BugReportStatus } from "@workspace/validation/modules/bug-report/consts/bug-report-status.const";
import type { InferInsertModel } from "drizzle-orm";

type BugReportDraft = Omit<InferInsertModel<typeof bugReportTable>, "shortId">;

const STORE = "4a8c69a1-1ab1-45a8-8497-eae1e506d9d1";
const MARKETING = "4a8c69a1-1ab1-45a8-8497-eae1e506d9d2";
const HOUR_MS = 60 * 60 * 1000;

const ENVIRONMENTS = {
  chromeMac: {
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36",
    browser: "Chrome 129",
    os: "macOS",
    device: "desktop",
    viewportWidth: 1440,
    viewportHeight: 900,
  },
  safariMac: {
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
    browser: "Safari 18",
    os: "macOS",
    device: "desktop",
    viewportWidth: 1512,
    viewportHeight: 982,
  },
  safariIos: {
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    browser: "Safari 18",
    os: "iOS",
    device: "mobile",
    viewportWidth: 390,
    viewportHeight: 844,
  },
  firefoxWindows: {
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:131.0) Gecko/20100101 Firefox/131.0",
    browser: "Firefox 131",
    os: "Windows",
    device: "desktop",
    viewportWidth: 1366,
    viewportHeight: 768,
  },
  edgeWindows: {
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36 Edg/129.0.0.0",
    browser: "Edge 129",
    os: "Windows",
    device: "desktop",
    viewportWidth: 1920,
    viewportHeight: 1080,
  },
  chromeAndroid: {
    userAgent:
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36",
    browser: "Chrome 129",
    os: "Android",
    device: "mobile",
    viewportWidth: 412,
    viewportHeight: 915,
  },
} as const;

type EnvironmentKey = keyof typeof ENVIRONMENTS;
type PersonKey = "admin" | "alice" | "bob" | "priya" | "marcus" | "sofia" | "kenji" | "elena";

const PERSON_EMAIL: Record<PersonKey, string> = {
  admin: "admin@example.com",
  alice: "alice@example.com",
  bob: "bob@example.com",
  priya: "priya.nair@example.com",
  marcus: "marcus.lee@example.com",
  sofia: "sofia.rossi@example.com",
  kenji: "kenji.tanaka@example.com",
  elena: "elena.petrova@example.com",
};

type ExtraTicket = {
  n: number;
  projectId: string;
  status: BugReportStatus;
  severity: BugReportSeverity;
  assignee?: PersonKey;
  title: string;
  description: string;
  steps?: string;
  reporter: string;
  url: string;
  env: EnvironmentKey;
  createdDaysAgo: number;
  createdHour: number;
  lagHours: number;
  consoleError?: string;
  failedRequest?: { method: string; url: string; status: number; durationMs: number };
  context?: Record<string, unknown>;
};

// Ids continue after the base seed tickets (...d901 to ...d90b).
export function extraTicketId(n: number): string {
  return "6a8c69a1-1ab1-45a8-8497-eae1e506d9" + (0x0b + n).toString(16).padStart(2, "0");
}

// A moment N days ago at a fixed UTC hour. Never in the future.
function moment(daysAgo: number, hour: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(hour, (hour * 17) % 60, 0, 0);
  return date.getTime() > Date.now() ? new Date(Date.now() - 10 * 60 * 1000) : date;
}

const TICKETS: ExtraTicket[] = [
  {
    n: 1,
    projectId: STORE,
    status: BugReportStatus.NEW,
    severity: BugReportSeverity.HIGH,
    title: "Apple Pay button is missing on Safari checkout",
    description: "On Safari for Mac the payment step only offers the card form. Apple Pay shows up on iPhone.",
    steps: "1. Open Safari on a Mac with a wallet card.\n2. Go to checkout and reach the payment step.",
    reporter: "dana@shopper.test",
    url: "https://store.acme.test/checkout/pay",
    env: "safariMac",
    createdDaysAgo: 2,
    createdHour: 9,
    lagHours: 0,
    consoleError: "ApplePaySession is not available in this context",
  },
  {
    n: 2,
    projectId: STORE,
    status: BugReportStatus.NEW,
    severity: BugReportSeverity.MEDIUM,
    title: "Order confirmation shows prices in the wrong currency",
    description: "A shopper in Germany paid in EUR but the confirmation page lists the totals in USD.",
    reporter: "felix@shopper.test",
    url: "https://store.acme.test/orders/confirmation",
    env: "chromeAndroid",
    createdDaysAgo: 3,
    createdHour: 17,
    lagHours: 0,
    context: { locale: "de-DE", currency: "EUR" },
  },
  {
    n: 3,
    projectId: STORE,
    status: BugReportStatus.NEW,
    severity: BugReportSeverity.LOW,
    title: "Product gallery arrows overlap the thumbnail strip",
    description: "On a wide window the next and previous arrows sit on top of the first and last thumbnails.",
    reporter: "grace@shopper.test",
    url: "https://store.acme.test/products/linen-shirt",
    env: "edgeWindows",
    createdDaysAgo: 5,
    createdHour: 12,
    lagHours: 0,
  },
  {
    n: 4,
    projectId: STORE,
    status: BugReportStatus.NEW,
    severity: BugReportSeverity.CRITICAL,
    assignee: "marcus",
    title: "Stock goes negative when two orders land at the same time",
    description: "Two shoppers bought the last unit within a second. Both orders went through and stock shows -1.",
    reporter: "support@acme.test",
    url: "https://store.acme.test/admin/inventory",
    env: "chromeMac",
    createdDaysAgo: 6,
    createdHour: 8,
    lagHours: 52,
    failedRequest: { method: "POST", url: "https://store.acme.test/api/orders", status: 201, durationMs: 412 },
    context: { sku: "LS-0042", stock: -1 },
  },
  {
    n: 5,
    projectId: STORE,
    status: BugReportStatus.IN_PROGRESS,
    severity: BugReportSeverity.HIGH,
    assignee: "priya",
    title: "Saved cards disappear after a password change",
    description: "After resetting the password the shopper has no saved cards anymore and must retype every number.",
    steps: "1. Save a card at checkout.\n2. Reset the password from the login page.\n3. Open Payment methods.",
    reporter: "hana@shopper.test",
    url: "https://store.acme.test/account/payment-methods",
    env: "firefoxWindows",
    createdDaysAgo: 7,
    createdHour: 14,
    lagHours: 130,
    failedRequest: { method: "GET", url: "https://store.acme.test/api/payment-methods", status: 200, durationMs: 96 },
  },
  {
    n: 6,
    projectId: STORE,
    status: BugReportStatus.IN_PROGRESS,
    severity: BugReportSeverity.MEDIUM,
    assignee: "sofia",
    title: "Search ignores the selected category when the query has a space",
    description: "Searching for 'linen shirt' inside Men shows results from every category.",
    reporter: "ivan@shopper.test",
    url: "https://store.acme.test/search?q=linen+shirt&category=men",
    env: "chromeMac",
    createdDaysAgo: 9,
    createdHour: 10,
    lagHours: 70,
  },
  {
    n: 7,
    projectId: STORE,
    status: BugReportStatus.IN_PROGRESS,
    severity: BugReportSeverity.LOW,
    assignee: "kenji",
    title: "Wishlist heart does not toggle back on mobile",
    description: "Tapping the heart a second time leaves it filled. The item is removed after a reload.",
    reporter: "julia@shopper.test",
    url: "https://store.acme.test/wishlist",
    env: "safariIos",
    createdDaysAgo: 4,
    createdHour: 18,
    lagHours: 20,
  },
  {
    n: 8,
    projectId: STORE,
    status: BugReportStatus.IN_PROGRESS,
    severity: BugReportSeverity.HIGH,
    assignee: "admin",
    title: "Tax is applied twice to orders with gift wrap",
    description: "The gift wrap line is taxed in the cart and again by the order service, so the total is too high.",
    steps: "1. Add any product.\n2. Enable gift wrap.\n3. Compare the cart and order totals.",
    reporter: "kai@shopper.test",
    url: "https://store.acme.test/cart",
    env: "edgeWindows",
    createdDaysAgo: 11,
    createdHour: 13,
    lagHours: 250,
    context: { giftWrap: true, taxRate: 0.2 },
  },
  {
    n: 9,
    projectId: STORE,
    status: BugReportStatus.RESOLVED,
    severity: BugReportSeverity.HIGH,
    assignee: "elena",
    title: "UK postcodes with a space are rejected",
    description: "Addresses like SW1A 1AA fail validation with 'Invalid postal code'.",
    reporter: "liam@shopper.test",
    url: "https://store.acme.test/checkout/shipping",
    env: "chromeMac",
    createdDaysAgo: 16,
    createdHour: 9,
    lagHours: 95,
    failedRequest: {
      method: "POST",
      url: "https://store.acme.test/api/address/validate",
      status: 422,
      durationMs: 140,
    },
  },
  {
    n: 10,
    projectId: STORE,
    status: BugReportStatus.RESOLVED,
    severity: BugReportSeverity.MEDIUM,
    assignee: "marcus",
    title: "Product images load at full size on slow connections",
    description: "The catalog page downloads the 4000px originals. First paint takes more than four seconds on 3G.",
    reporter: "mona@shopper.test",
    url: "https://store.acme.test/catalog",
    env: "chromeAndroid",
    createdDaysAgo: 20,
    createdHour: 15,
    lagHours: 160,
  },
  {
    n: 11,
    projectId: STORE,
    status: BugReportStatus.CLOSED,
    severity: BugReportSeverity.LOW,
    assignee: "bob",
    title: "Double click on Add to cart shows two toasts",
    description: "A fast double click adds one item but shows the success toast twice.",
    reporter: "nils@shopper.test",
    url: "https://store.acme.test/products/linen-shirt",
    env: "firefoxWindows",
    createdDaysAgo: 24,
    createdHour: 11,
    lagHours: 200,
  },
  {
    n: 12,
    projectId: STORE,
    status: BugReportStatus.CLOSED,
    severity: BugReportSeverity.MEDIUM,
    assignee: "alice",
    title: "Out of stock badge is cut off on the product card",
    description: "The badge is clipped on the right edge for products with long names.",
    reporter: "olga@shopper.test",
    url: "https://store.acme.test/catalog?sort=popular",
    env: "safariMac",
    createdDaysAgo: 28,
    createdHour: 16,
    lagHours: 260,
  },
  {
    n: 13,
    projectId: MARKETING,
    status: BugReportStatus.NEW,
    severity: BugReportSeverity.MEDIUM,
    title: "Newsletter signup says success but no email arrives",
    description: "The form confirms the subscription, yet the welcome email never shows up, even after an hour.",
    reporter: "pia@reader.test",
    url: "https://acme.test/blog",
    env: "chromeMac",
    createdDaysAgo: 2,
    createdHour: 14,
    lagHours: 0,
    failedRequest: { method: "POST", url: "https://acme.test/api/newsletter", status: 200, durationMs: 220 },
  },
  {
    n: 14,
    projectId: MARKETING,
    status: BugReportStatus.NEW,
    severity: BugReportSeverity.LOW,
    title: "Footer social icons have no hover state",
    description: "The icons look the same on hover and focus, so it is unclear they are links.",
    reporter: "quinn@reader.test",
    url: "https://acme.test/",
    env: "firefoxWindows",
    createdDaysAgo: 8,
    createdHour: 11,
    lagHours: 0,
  },
  {
    n: 15,
    projectId: MARKETING,
    status: BugReportStatus.IN_PROGRESS,
    severity: BugReportSeverity.MEDIUM,
    assignee: "priya",
    title: "Blog post dates use the wrong timezone",
    description: "Posts published late in the evening show the next day's date for readers in the US.",
    reporter: "ruth@reader.test",
    url: "https://acme.test/blog/launch-notes",
    env: "safariMac",
    createdDaysAgo: 6,
    createdHour: 15,
    lagHours: 138,
  },
  {
    n: 16,
    projectId: MARKETING,
    status: BugReportStatus.IN_PROGRESS,
    severity: BugReportSeverity.HIGH,
    assignee: "sofia",
    title: "Cookie banner covers the Book a demo button on mobile",
    description: "The banner stays on top of the sticky call to action until the visitor accepts cookies.",
    reporter: "sven@reader.test",
    url: "https://acme.test/",
    env: "safariIos",
    createdDaysAgo: 10,
    createdHour: 9,
    lagHours: 200,
  },
  {
    n: 17,
    projectId: MARKETING,
    status: BugReportStatus.RESOLVED,
    severity: BugReportSeverity.MEDIUM,
    assignee: "kenji",
    title: "Case study PDF download returns 404",
    description: "The Download PDF button on the Northwind case study leads to a missing file.",
    reporter: "tess@reader.test",
    url: "https://acme.test/customers/northwind",
    env: "edgeWindows",
    createdDaysAgo: 14,
    createdHour: 12,
    lagHours: 70,
    failedRequest: { method: "GET", url: "https://acme.test/files/northwind.pdf", status: 404, durationMs: 75 },
  },
  {
    n: 18,
    projectId: MARKETING,
    status: BugReportStatus.RESOLVED,
    severity: BugReportSeverity.LOW,
    assignee: "bob",
    title: "Typo in the Terms of Service heading",
    description: "The heading reads 'Terms of Servise'.",
    reporter: "uma@reader.test",
    url: "https://acme.test/terms",
    env: "chromeMac",
    createdDaysAgo: 19,
    createdHour: 10,
    lagHours: 30,
  },
  {
    n: 19,
    projectId: MARKETING,
    status: BugReportStatus.CLOSED,
    severity: BugReportSeverity.HIGH,
    assignee: "elena",
    title: "Language switcher resets the scroll position",
    description: "Switching the language sends the reader back to the top of a long article.",
    reporter: "vik@reader.test",
    url: "https://acme.test/blog/design-system-notes",
    env: "chromeAndroid",
    createdDaysAgo: 22,
    createdHour: 14,
    lagHours: 150,
  },
  {
    n: 20,
    projectId: MARKETING,
    status: BugReportStatus.CLOSED,
    severity: BugReportSeverity.LOW,
    assignee: "admin",
    title: "Open Graph image is missing on shared pricing links",
    description: "Sharing the pricing page in a chat app shows a blank preview card.",
    reporter: "wes@reader.test",
    url: "https://acme.test/pricing",
    env: "firefoxWindows",
    createdDaysAgo: 30,
    createdHour: 9,
    lagHours: 400,
  },
];

export function buildExtraBugReportDrafts(users: UserRow[]): BugReportDraft[] {
  const userId = (key: PersonKey) => users.find((user) => user.email === PERSON_EMAIL[key])?.id ?? null;
  const latest = Date.now() - 5 * 60 * 1000;

  return TICKETS.map((ticket) => {
    const createdAt = moment(ticket.createdDaysAgo, ticket.createdHour);
    const updatedAt = new Date(
      Math.max(createdAt.getTime(), Math.min(createdAt.getTime() + ticket.lagHours * HOUR_MS, latest)),
    );
    const finished = ticket.status === BugReportStatus.RESOLVED || ticket.status === BugReportStatus.CLOSED;
    const env = ENVIRONMENTS[ticket.env];

    return {
      id: extraTicketId(ticket.n),
      projectId: ticket.projectId,
      assignedTo: ticket.assignee ? userId(ticket.assignee) : null,
      status: ticket.status,
      severity: ticket.severity,
      title: ticket.title,
      description: ticket.description,
      stepsToReproduce: ticket.steps ?? null,
      reporterEmail: ticket.reporter,
      url: ticket.url,
      ...env,
      hasReplay: false,
      consoleLogs: ticket.consoleError
        ? [{ level: "error", message: ticket.consoleError, timestamp: createdAt.toISOString() }]
        : null,
      networkLogs: ticket.failedRequest ? [ticket.failedRequest] : null,
      customContext: ticket.context ?? null,
      createdAt,
      updatedAt,
      resolvedAt: finished ? updatedAt : null,
    };
  });
}
