import "@workspace/database/env/load-root-env";

import { pool } from "@workspace/database";
import { seedApiKey } from "@workspace/database/seed/api-key";
import { seedAuditLog } from "@workspace/database/seed/audit-log";
import { seedBugReport } from "@workspace/database/seed/bug-report";
import { loadSeedObjectPutForCurrentEnv, uploadSeedBugReportFiles } from "@workspace/database/seed/bug-report-file";
import { seedComment } from "@workspace/database/seed/comment";
import { seedInvitation } from "@workspace/database/seed/invitation";
import { seedMembership } from "@workspace/database/seed/membership";
import { seedOrganization } from "@workspace/database/seed/organization";
import { seedNotification } from "@workspace/database/seed/notification";
import { seedProject } from "@workspace/database/seed/project";
import { seedProjectAccess } from "@workspace/database/seed/project-access";
import { seedUser } from "@workspace/database/seed/user";

async function main() {
  const users = await seedUser();
  const organizations = await seedOrganization();
  const memberships = await seedMembership(users, organizations);
  await seedInvitation(users, organizations);
  const projects = await seedProject(organizations);
  if (memberships && projects.length > 0) {
    await seedProjectAccess(memberships, projects);
  }
  await seedApiKey(projects);
  const bugReports = await seedBugReport(projects, users);
  await seedComment(bugReports, users);
  await seedAuditLog(bugReports, users);
  await seedNotification(bugReports, users, memberships ?? [], projects);
  await uploadSeedBugReportFiles(bugReports, loadSeedObjectPutForCurrentEnv());
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });
