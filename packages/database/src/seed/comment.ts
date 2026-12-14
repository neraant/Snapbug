import { db } from "@workspace/database";
import { commentTable } from "@workspace/database/schema";
import { extraTicketId } from "@workspace/database/seed/bug-report-extra";
import type { UserRow } from "@workspace/database/seed/user";
import { inArray, type InferInsertModel, type InferSelectModel } from "drizzle-orm";

import { bugReportTable } from "@workspace/database/schema";

type CommentInsert = InferInsertModel<typeof commentTable>;
type BugReportRow = InferSelectModel<typeof bugReportTable>;

const EMAIL = {
  admin: "admin@example.com",
  alice: "alice@example.com",
  bob: "bob@example.com",
  priya: "priya.nair@example.com",
  marcus: "marcus.lee@example.com",
  sofia: "sofia.rossi@example.com",
  kenji: "kenji.tanaka@example.com",
  elena: "elena.petrova@example.com",
} as const;

type Author = keyof typeof EMAIL;

// "at" is how far into the ticket's life the comment is posted: 0 is creation, 1 is the last update.
type CommentPlan = { ticketId: string; author: Author; at: number; body: string };

const COMMENT_PLAN: CommentPlan[] = [
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d903",
    author: "alice",
    at: 0.3,
    body: "Reproduced at 1280px. The summary reads a stale cart snapshot.",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d903",
    author: "bob",
    at: 0.6,
    body: "Fix is in review: the total now derives from the line items.",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d904",
    author: "alice",
    at: 0.4,
    body: "The address API times out after 8s from the EU. Checking rate limits.",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d904",
    author: "admin",
    at: 0.7,
    body: "Can we fall back to manual entry with a hint while this is open?",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d905",
    author: "bob",
    at: 0.35,
    body: "The cookie is rejected: SameSite=None is sent without Secure.",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d905",
    author: "admin",
    at: 0.8,
    body: "Deployed. Confirmed on Firefox and Chrome.",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d908",
    author: "alice",
    at: 0.2,
    body: "The retry has no idempotency key. Treating this as top priority.",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d908",
    author: "priya",
    at: 0.5,
    body: "Refunded both orders manually and told the customer.",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d908",
    author: "alice",
    at: 0.9,
    body: "Idempotency fix shipped. Closing.",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d90a",
    author: "bob",
    at: 0.5,
    body: "The validator rejects plus addressing. Patch coming.",
  },
  {
    ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d90b",
    author: "alice",
    at: 0.4,
    body: "plans is undefined when the feature flag payload is empty.",
  },
  { ticketId: "6a8c69a1-1ab1-45a8-8497-eae1e506d90b", author: "kenji", at: 0.8, body: "Verified on iOS 18 Safari." },
  {
    ticketId: extraTicketId(4),
    author: "marcus",
    at: 0.3,
    body: "Two workers read the same stock row before the decrement. Adding a row lock.",
  },
  {
    ticketId: extraTicketId(4),
    author: "admin",
    at: 0.7,
    body: "Please add a regression test that places two orders in parallel.",
  },
  {
    ticketId: extraTicketId(5),
    author: "priya",
    at: 0.3,
    body: "Reproduced. The saved card tokens are cleared on password reset.",
  },
  {
    ticketId: extraTicketId(5),
    author: "sofia",
    at: 0.6,
    body: "Related: remember-me tokens get invalidated at the same time.",
  },
  {
    ticketId: extraTicketId(6),
    author: "sofia",
    at: 0.5,
    body: "The category param is dropped when the query contains a space.",
  },
  {
    ticketId: extraTicketId(7),
    author: "kenji",
    at: 0.4,
    body: "The touchend handler never resets the pressed state.",
  },
  {
    ticketId: extraTicketId(8),
    author: "admin",
    at: 0.3,
    body: "The gift wrap line is taxed in both the cart and the order service.",
  },
  {
    ticketId: extraTicketId(8),
    author: "marcus",
    at: 0.6,
    body: "I can take the cart side if someone picks up the order service.",
  },
  {
    ticketId: extraTicketId(9),
    author: "elena",
    at: 0.5,
    body: "The regex disallowed whitespace. Switched to a proper UK postcode pattern.",
  },
  {
    ticketId: extraTicketId(10),
    author: "marcus",
    at: 0.6,
    body: "Added srcset and size hints. LCP dropped from 4.1s to 2.2s.",
  },
  {
    ticketId: extraTicketId(11),
    author: "bob",
    at: 0.5,
    body: "The button is now disabled while the request is pending.",
  },
  { ticketId: extraTicketId(12), author: "alice", at: 0.5, body: "Moved the badge inside the card padding." },
  {
    ticketId: extraTicketId(15),
    author: "priya",
    at: 0.5,
    body: "Dates were formatted on the server in UTC. Switching to the viewer timezone.",
  },
  {
    ticketId: extraTicketId(16),
    author: "sofia",
    at: 0.4,
    body: "The banner z-index sits above the sticky CTA. Reordering the layers.",
  },
  { ticketId: extraTicketId(16), author: "kenji", at: 0.8, body: "Looks good on a Pixel 8 and an iPhone 15." },
  { ticketId: extraTicketId(17), author: "kenji", at: 0.4, body: "The file was renamed in the CMS. Added a redirect." },
  { ticketId: extraTicketId(17), author: "elena", at: 0.9, body: "The link works now." },
  {
    ticketId: extraTicketId(19),
    author: "elena",
    at: 0.5,
    body: "The router replaces the page instead of pushing, which loses the scroll offset.",
  },
];

const HOUR_MS = 60 * 60 * 1000;

export async function seedComment(bugReports: BugReportRow[], users: UserRow[]) {
  const ticketById = new Map(bugReports.map((bugReport) => [bugReport.id, bugReport]));
  const userIdByEmail = new Map(users.map((user) => [user.email, user.id]));

  const commentData: CommentInsert[] = COMMENT_PLAN.flatMap((plan, index) => {
    const ticket = ticketById.get(plan.ticketId);
    const authorUserId = userIdByEmail.get(EMAIL[plan.author]);
    if (!ticket || !authorUserId) return [];

    const start = ticket.createdAt.getTime() + HOUR_MS;
    const end = ticket.updatedAt.getTime();
    if (end <= start) return [];

    return [
      {
        id: "9a8c69a1-1ab1-45a8-8497-eae1e506" + (0xc000 + index).toString(16),
        bugReportId: ticket.id,
        authorUserId,
        body: plan.body,
        authorSource: "web" as const,
        createdAt: new Date(start + (end - start) * plan.at),
      },
    ];
  });

  if (commentData.length === 0) return [];

  await db.insert(commentTable).values(commentData).onConflictDoNothing();

  return db
    .select()
    .from(commentTable)
    .where(
      inArray(
        commentTable.bugReportId,
        commentData.map((comment) => comment.bugReportId),
      ),
    );
}
