import { createHash } from "node:crypto";

import { db } from "@workspace/database";
import { invitationTable } from "@workspace/database/schema";
import type { OrganizationRow } from "@workspace/database/seed/organization";
import type { UserRow } from "@workspace/database/seed/user";
import { UserRole } from "@workspace/validation/modules/user/consts/user-role.const";
import type { InferInsertModel } from "drizzle-orm";

type InvitationInsert = InferInsertModel<typeof invitationTable>;

const STORE_PROJECT_ID = "4a8c69a1-1ab1-45a8-8497-eae1e506d9d1";
const MARKETING_PROJECT_ID = "4a8c69a1-1ab1-45a8-8497-eae1e506d9d2";
const DAY_MS = 24 * 60 * 60 * 1000;
const INVITATION_TTL_DAYS = 7;

export async function seedInvitation(users: UserRow[], organizations: OrganizationRow[]) {
  const organization = organizations[0];
  const admin = users.find((user) => user.email === "admin@example.com");
  const priya = users.find((user) => user.email === "priya.nair@example.com");

  if (!organization || !admin) return;

  const plan = [
    { n: 1, email: "tom.becker@example.com", invitedBy: admin.id, ageDays: 2, projectIds: [STORE_PROJECT_ID] },
    {
      n: 2,
      email: "nadia.khan@example.com",
      invitedBy: priya?.id ?? admin.id,
      ageDays: 1,
      projectIds: [STORE_PROJECT_ID, MARKETING_PROJECT_ID],
    },
    { n: 3, email: "leo.martin@example.com", invitedBy: admin.id, ageDays: 12, projectIds: [MARKETING_PROJECT_ID] },
  ];

  const invitationData: InvitationInsert[] = plan.map((item) => {
    const createdAt = new Date(Date.now() - item.ageDays * DAY_MS);
    const id = "8b8c69a1-1ab1-45a8-8497-eae1e506d9d" + item.n;

    return {
      id,
      organizationId: organization.id,
      email: item.email,
      tokenHash: createHash("sha256")
        .update("seed-invitation-" + id)
        .digest("hex"),
      invitedByUserId: item.invitedBy,
      role: UserRole.USER,
      projectIds: item.projectIds,
      createdAt,
      expiresAt: new Date(createdAt.getTime() + INVITATION_TTL_DAYS * DAY_MS),
    };
  });

  await db.insert(invitationTable).values(invitationData).onConflictDoNothing();
}
