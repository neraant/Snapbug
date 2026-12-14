import { db } from "@workspace/database";
import { userTable } from "@workspace/database/schema";
import bcrypt from "bcryptjs";
import { inArray, type InferInsertModel, type InferSelectModel } from "drizzle-orm";

const SEED_PASSWORD_ROUNDS = 12;

type UserInsert = InferInsertModel<typeof userTable>;
export type UserRow = InferSelectModel<typeof userTable>;

export const SEED_ADMIN_EMAILS = ["admin@example.com", "priya.nair@example.com"];

export async function seedUser(): Promise<UserRow[]> {
  const passwordHash = await bcrypt.hash("password", SEED_PASSWORD_ROUNDS);
  const now = new Date();

  const userData: UserInsert[] = [
    seedUserRow("0a8c69a1-1ab1-45a8-8497-eae1e506d9d3", "admin@example.com", "Admin", 45),
    seedUserRow("0a8c69a1-1ab1-45a8-8497-eae1e506d9d4", "alice@example.com", "Alice", 41),
    seedUserRow("1a8c69a1-1ab1-45a8-8497-eae1e506d9d4", "bob@example.com", "Bob", 34),
    seedUserRow("0b8c69a1-1ab1-45a8-8497-eae1e506d9d1", "priya.nair@example.com", "Priya Nair", 43),
    seedUserRow("0b8c69a1-1ab1-45a8-8497-eae1e506d9d2", "marcus.lee@example.com", "Marcus Lee", 22),
    seedUserRow("0b8c69a1-1ab1-45a8-8497-eae1e506d9d3", "sofia.rossi@example.com", "Sofia Rossi", 15),
    seedUserRow("0b8c69a1-1ab1-45a8-8497-eae1e506d9d4", "kenji.tanaka@example.com", "Kenji Tanaka", 9),
    seedUserRow("0b8c69a1-1ab1-45a8-8497-eae1e506d9d5", "elena.petrova@example.com", "Elena Petrova", 4),
  ];

  function seedUserRow(id: string, email: string, name: string, joinedDaysAgo: number): UserInsert {
    const joinedAt = daysAgo(joinedDaysAgo);
    return { id, email, name, passwordHash, onboardingCompletedAt: joinedAt, createdAt: joinedAt, updatedAt: now };
  }

  await db
    .insert(userTable)
    .values(userData.map((user) => ({ ...user, interfaceLanguage: "en" as const })))
    .onConflictDoUpdate({
      target: userTable.email,
      set: { interfaceLanguage: "en", passwordHash },
    });

  return db
    .select()
    .from(userTable)
    .where(
      inArray(
        userTable.email,
        userData.map((user) => user.email),
      ),
    );
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(9, 0, 0, 0);
  return date;
}
