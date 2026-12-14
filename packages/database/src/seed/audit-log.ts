import { db } from "@workspace/database";
import { auditLogTable, type bugReportTable } from "@workspace/database/schema";
import type { UserRow } from "@workspace/database/seed/user";
import { BugReportStatus } from "@workspace/validation/modules/bug-report/consts/bug-report-status.const";
import { sql, type InferInsertModel, type InferSelectModel } from "drizzle-orm";

type AuditLogInsert = InferInsertModel<typeof auditLogTable>;
type BugReportRow = InferSelectModel<typeof bugReportTable>;

const ORGANIZATION_ID = "2a8c69a1-1ab1-45a8-8497-eae1e506d9d1";
const ID_PREFIX = "8a8c69a1-1ab1-45a8-8497-eae1e5";

// Builds a short ticket history: created, then moved to in progress, then resolved or closed.
export async function seedAuditLog(bugReports: BugReportRow[], users: UserRow[]) {
  const adminId = users.find((user) => user.email === "admin@example.com")?.id ?? null;
  const rows: AuditLogInsert[] = [];

  const push = (row: Omit<AuditLogInsert, "id" | "organizationId" | "entityType" | "source">) => {
    rows.push({
      id: ID_PREFIX + (rows.length + 1).toString(16).padStart(6, "0"),
      organizationId: ORGANIZATION_ID,
      entityType: "bug-report",
      source: "web",
      ...row,
    });
  };

  const ordered = [...bugReports].sort((left, right) => left.createdAt.getTime() - right.createdAt.getTime());

  for (const ticket of ordered) {
    const actorId = ticket.assignedTo ?? adminId;
    const span = ticket.updatedAt.getTime() - ticket.createdAt.getTime();

    push({
      action: "Create bug report",
      actorType: "api-key",
      actorId: null,
      entityId: ticket.id,
      projectId: ticket.projectId,
      occurredAt: ticket.createdAt,
      changes: {
        title: { from: null, to: ticket.title },
        status: { from: null, to: BugReportStatus.NEW },
        severity: { from: null, to: ticket.severity },
      },
    });

    if (ticket.status === BugReportStatus.NEW || span <= 0) continue;

    const finished = ticket.status === BugReportStatus.RESOLVED || ticket.status === BugReportStatus.CLOSED;

    push({
      action: "Update bug report",
      actorType: "user",
      actorId,
      entityId: ticket.id,
      projectId: ticket.projectId,
      occurredAt: new Date(ticket.createdAt.getTime() + span * (finished ? 0.25 : 0.6)),
      changes: { status: { from: BugReportStatus.NEW, to: BugReportStatus.IN_PROGRESS } },
    });

    if (!finished) continue;

    push({
      action: "Update bug report",
      actorType: "user",
      actorId,
      entityId: ticket.id,
      projectId: ticket.projectId,
      occurredAt: ticket.updatedAt,
      changes: {
        status: { from: BugReportStatus.IN_PROGRESS, to: ticket.status },
        resolvedAt: { from: null, to: ticket.updatedAt.toISOString() },
      },
    });
  }

  await db.delete(auditLogTable).where(sql`${auditLogTable.id}::text like ${ID_PREFIX + "%"}`);
  if (rows.length > 0) await db.insert(auditLogTable).values(rows);
}
