import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, startupsTable, connectionsTable, interestsTable } from "@workspace/db";
import { eq, sql, desc, gte } from "drizzle-orm";
import { GetFeaturedStartupsQueryParams, GetRecentActivityQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/stats", async (req, res) => {
  const [startupStats] = await db
    .select({
      totalStartups: sql<number>`count(*)`.mapWith(Number),
      totalFundingGoal: sql<number>`coalesce(sum(funding_goal::numeric), 0)`.mapWith(Number),
      totalFundingRaised: sql<number>`coalesce(sum(funding_raised::numeric), 0)`.mapWith(Number),
    })
    .from(startupsTable);

  const [investorStats] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(usersTable)
    .where(eq(usersTable.role, "investor"));

  const [entrepreneurStats] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(usersTable)
    .where(eq(usersTable.role, "entrepreneur"));

  const [connectionStats] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(connectionsTable)
    .where(eq(connectionsTable.status, "accepted"));

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [recentStats] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(startupsTable)
    .where(gte(startupsTable.createdAt, thirtyDaysAgo));

  return res.json({
    totalStartups: startupStats.totalStartups,
    totalInvestors: investorStats.count,
    totalEntrepreneurs: entrepreneurStats.count,
    totalConnections: connectionStats.count,
    totalFundingGoal: startupStats.totalFundingGoal,
    totalFundingRaised: startupStats.totalFundingRaised,
    recentStartups: recentStats.count,
  });
});

router.get("/featured", async (req, res) => {
  const query = GetFeaturedStartupsQueryParams.safeParse(req.query);
  const limit = query.success ? (query.data.limit ?? 6) : 6;

  const startups = await db
    .select({
      id: startupsTable.id,
      founderId: startupsTable.founderId,
      founderName: usersTable.name,
      founderAvatarUrl: usersTable.avatarUrl,
      name: startupsTable.name,
      tagline: startupsTable.tagline,
      description: startupsTable.description,
      sector: startupsTable.sector,
      stage: startupsTable.stage,
      fundingGoal: startupsTable.fundingGoal,
      fundingRaised: startupsTable.fundingRaised,
      logoUrl: startupsTable.logoUrl,
      websiteUrl: startupsTable.websiteUrl,
      pitchDeckUrl: startupsTable.pitchDeckUrl,
      teamSize: startupsTable.teamSize,
      interestCount: sql<number>`(select count(*) from interests where startup_id = ${startupsTable.id})`.mapWith(Number),
      createdAt: startupsTable.createdAt,
    })
    .from(startupsTable)
    .leftJoin(usersTable, eq(startupsTable.founderId, usersTable.id))
    .orderBy(
      desc(sql`(select count(*) from interests where startup_id = ${startupsTable.id})`)
    )
    .limit(limit);

  return res.json(startups);
});

router.get("/sector-breakdown", async (req, res) => {
  const breakdown = await db
    .select({
      sector: startupsTable.sector,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(startupsTable)
    .groupBy(startupsTable.sector)
    .orderBy(desc(sql`count(*)`));

  return res.json(breakdown);
});

router.get("/activity", async (req, res) => {
  const query = GetRecentActivityQueryParams.safeParse(req.query);
  const limit = query.success ? (query.data.limit ?? 10) : 10;

  const recentStartups = await db
    .select({
      id: startupsTable.id,
      name: startupsTable.name,
      founderName: usersTable.name,
      founderAvatarUrl: usersTable.avatarUrl,
      createdAt: startupsTable.createdAt,
    })
    .from(startupsTable)
    .leftJoin(usersTable, eq(startupsTable.founderId, usersTable.id))
    .orderBy(desc(startupsTable.createdAt))
    .limit(limit);

  const recentConnections = await db
    .select({
      id: connectionsTable.id,
      requesterId: connectionsTable.requesterId,
      createdAt: connectionsTable.createdAt,
    })
    .from(connectionsTable)
    .where(eq(connectionsTable.status, "accepted"))
    .orderBy(desc(connectionsTable.createdAt))
    .limit(limit);

  const recentUsers = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      avatarUrl: usersTable.avatarUrl,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt))
    .limit(limit);

  const connUserIds = [...new Set(recentConnections.map((c) => c.requesterId))];
  let connUsers: Array<{ id: number; name: string; avatarUrl: string | null }> = [];
  if (connUserIds.length > 0) {
    const { or } = await import("drizzle-orm");
    connUsers = await db
      .select({ id: usersTable.id, name: usersTable.name, avatarUrl: usersTable.avatarUrl })
      .from(usersTable)
      .where(or(...connUserIds.map((id) => eq(usersTable.id, id)))!);
  }
  const connUserMap = Object.fromEntries(connUsers.map((u) => [u.id, u]));

  const activities: Array<{
    id: number;
    type: string;
    description: string;
    actorName: string | null;
    actorAvatarUrl: string | null;
    targetName: string | null;
    createdAt: Date;
  }> = [
    ...recentStartups.map((s) => ({
      id: s.id * 10 + 1,
      type: "new_startup" as const,
      description: `${s.founderName ?? "Someone"} listed a new startup`,
      actorName: s.founderName ?? null,
      actorAvatarUrl: s.founderAvatarUrl ?? null,
      targetName: s.name,
      createdAt: s.createdAt,
    })),
    ...recentConnections.map((c) => ({
      id: c.id * 10 + 2,
      type: "new_connection" as const,
      description: `${connUserMap[c.requesterId]?.name ?? "Someone"} made a new connection`,
      actorName: connUserMap[c.requesterId]?.name ?? null,
      actorAvatarUrl: connUserMap[c.requesterId]?.avatarUrl ?? null,
      targetName: null,
      createdAt: c.createdAt,
    })),
    ...recentUsers.map((u) => ({
      id: u.id * 10 + 3,
      type: "new_user" as const,
      description: `${u.name} joined as ${u.role}`,
      actorName: u.name,
      actorAvatarUrl: u.avatarUrl ?? null,
      targetName: null,
      createdAt: u.createdAt,
    })),
  ];

  activities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return res.json(activities.slice(0, limit));
});

export default router;
