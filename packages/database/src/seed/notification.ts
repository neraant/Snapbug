import { db } from "@workspace/database";
import {
  notificationTable,
  type bugReportTable,
  type membershipTable,
  type projectTable,
} from "@workspace/database/schema";
import { extraTicketId } from "@workspace/database/seed/bug-report-extra";
import type { UserRow } from "@workspace/database/seed/user";
import { inArray, type InferInsertModel, type InferSelectModel } from "drizzle-orm";

type NotificationInsert = InferInsertModel<typeof notificationTable>;
type BugReportRow = InferSelectModel<typeof bugReportTable>;
type MembershipRow = InferSelectModel<typeof membershipTable>;
type ProjectRow = InferSelectModel<typeof projectTable>;

const ORGANIZATION_ID = "2a8c69a1-1ab1-45a8-8497-eae1e506d9d1";
const HOUR_MS = 60 * 60 * 1000;

// A small inbox for the admin: a mix of read and unread items from the last weeks.
export async function seedNotification(
  bugReports: BugReportRow[],
  users: UserRow[],
  memberships: MembershipRow[],
  projects: ProjectRow[],
) {
  const admin = users.find((user) => user.email === "admin@example.com");
  if (!admin) return;

  const userByEmail = new Map(users.map((user) => [user.email, user]));
  const ticketById = new Map(bugReports.map((bugReport) => [bugReport.id, bugReport]));
  const projectNameById = new Map(projects.map((project) => [project.id, project.name]));
  const now = Date.now();
  const rows: NotificationInsert[] = [];

  const ticketPayload = (ticket: BugReportRow, actorName: string) => ({
    ticketShortId: ticket.shortId,
    ticketTitle: ticket.title,
    projectName: projectNameById.get(ticket.projectId) ?? "Acme Store",
    actorName,
  });

  const add = (
    type: NotificationInsert["type"],
    ticketId: string,
    actorEmail: string | null,
    progress: number,
    unread: boolean,
    payload: Partial<{ oldValue: string; newValue: string }> = {},
  ) => {
    const ticket = ticketById.get(ticketId);
    const actor = actorEmail ? userByEmail.get(actorEmail) : undefined;
    if (!ticket) return;

    const start = ticket.createdAt.getTime();
    const createdAt = new Date(
      Math.min(start + (ticket.updatedAt.getTime() - start) * progress + HOUR_MS, now - 60 * 1000),
    );

    rows.push({
      id: "7b8c69a1-1ab1-45a8-8497-eae1e506" + (0xd9d1 + rows.length).toString(16),
      organizationId: ORGANIZATION_ID,
      recipientUserId: admin.id,
      type,
      actorUserId: actor?.id ?? null,
      objectType: "bug-report",
      objectId: ticket.id,
      projectId: ticket.projectId,
      payload: { ...ticketPayload(ticket, actor?.name ?? "Someone"), ...payload },
      readAt: unread
        ? null
        : new Date(createdAt.getTime() + 2 * HOUR_MS > now ? now : createdAt.getTime() + 2 * HOUR_MS),
      archivedAt: null,
      createdAt,
    });
  };

  add("ticket.assigned", extraTicketId(8), "priya.nair@example.com", 0, false);
  add("comment.created", extraTicketId(8), "marcus.lee@example.com", 0.6, true);
  add("ticket.status_changed", extraTicketId(9), "elena.petrova@example.com", 1, false, {
    oldValue: "in_progress",
    newValue: "resolved",
  });
  add("ticket.created", extraTicketId(4), null, 0, true);
  add("ticket.created", extraTicketId(1), null, 0, true);
  add("comment.created", "6a8c69a1-1ab1-45a8-8497-eae1e506d904", "alice@example.com", 0.7, false);

  const elena = userByEmail.get("elena.petrova@example.com");
  const elenaMembership = memberships.find((membership) => membership.userId === elena?.id);
  if (elena && elenaMembership) {
    rows.push({
      id: "7b8c69a1-1ab1-45a8-8497-eae1e506" + (0xd9d1 + rows.length).toString(16),
      organizationId: ORGANIZATION_ID,
      recipientUserId: admin.id,
      type: "invitation.accepted",
      actorUserId: elena.id,
      objectType: "membership",
      objectId: elenaMembership.id,
      projectId: null,
      payload: { memberName: elena.name ?? "Elena Petrova", actorName: elena.name ?? "Elena Petrova" },
      readAt: new Date(elenaMembership.createdAt.getTime() + 3 * HOUR_MS),
      archivedAt: null,
      createdAt: elenaMembership.createdAt,
    });
  }

  if (rows.length === 0) return;

  await db.delete(notificationTable).where(
    inArray(
      notificationTable.id,
      rows.map((row) => row.id),
    ),
  );
  await db.insert(notificationTable).values(rows);
}
