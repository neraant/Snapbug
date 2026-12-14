import { db } from "@workspace/database";
import { membershipTable } from "@workspace/database/schema";
import type { OrganizationRow } from "@workspace/database/seed/organization";
import { SEED_ADMIN_EMAILS, type UserRow } from "@workspace/database/seed/user";
import { UserRole } from "@workspace/validation/modules/user/consts/user-role.const";
import { and, eq, inArray, type InferInsertModel } from "drizzle-orm";

type MembershipInsert = InferInsertModel<typeof membershipTable>;

// Order matters: it fixes the membership id of every seed user and how long ago they joined.
const MEMBERSHIP_PLAN: { email: string; joinedDaysAgo: number }[] = [
  { email: "admin@example.com", joinedDaysAgo: 45 },
  { email: "alice@example.com", joinedDaysAgo: 41 },
  { email: "bob@example.com", joinedDaysAgo: 34 },
  { email: "priya.nair@example.com", joinedDaysAgo: 43 },
  { email: "marcus.lee@example.com", joinedDaysAgo: 22 },
  { email: "sofia.rossi@example.com", joinedDaysAgo: 15 },
  { email: "kenji.tanaka@example.com", joinedDaysAgo: 9 },
  { email: "elena.petrova@example.com", joinedDaysAgo: 4 },
];

export async function seedMembership(users: UserRow[], organizations: OrganizationRow[]) {
  const organization = organizations[0];

  if (!organization) return;

  const membershipData: MembershipInsert[] = MEMBERSHIP_PLAN.flatMap((plan, index) => {
    const user = users.find((candidate) => candidate.email === plan.email);
    if (!user) return [];

    return [
      {
        id: "3a8c69a1-1ab1-45a8-8497-eae1e506" + (0xd9d0 + index).toString(16),
        userId: user.id,
        organizationId: organization.id,
        role: SEED_ADMIN_EMAILS.includes(user.email) ? UserRole.ADMIN : UserRole.USER,
        createdAt: daysAgo(plan.joinedDaysAgo),
      },
    ];
  });

  await db.insert(membershipTable).values(membershipData).onConflictDoNothing();

  return db
    .select()
    .from(membershipTable)
    .where(
      and(
        eq(membershipTable.organizationId, organization.id),
        inArray(
          membershipTable.userId,
          membershipData.map((membership) => membership.userId),
        ),
      ),
    );
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(9, 30, 0, 0);
  return date;
}
