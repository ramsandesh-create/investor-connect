import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, startupsTable, interestsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  CreateStartupBody,
  UpdateStartupBody,
  ListStartupsQueryParams,
  GetStartupParams,
  UpdateStartupParams,
  DeleteStartupParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const query = ListStartupsQueryParams.safeParse(req.query);
  if (!query.success) {
    return res.status(400).json({ error: "Invalid query params" });
  }
  const { sector, stage, limit, offset } = query.data;
  const { and } = await import("drizzle-orm");

  let q = db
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
    .$dynamic();

  const conditions = [];
  if (sector) conditions.push(eq(startupsTable.sector, sector));
  if (stage) conditions.push(eq(startupsTable.stage, stage));

  if (conditions.length > 0) {
    q = q.where(and(...conditions));
  }

  const startups = await q.limit(limit ?? 20).offset(offset ?? 0);
  return res.json(startups);
});

router.post("/", async (req, res) => {
  const body = CreateStartupBody.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "Invalid body", details: body.error });
  }
  const [startup] = await db.insert(startupsTable).values({
    ...body.data,
    fundingGoal: body.data.fundingGoal?.toString(),
  }).returning();

  const [founder] = await db.select().from(usersTable).where(eq(usersTable.id, startup.founderId));

  return res.status(201).json({
    ...startup,
    founderName: founder?.name ?? null,
    founderAvatarUrl: founder?.avatarUrl ?? null,
    interestCount: 0,
  });
});

router.get("/:id", async (req, res) => {
  const params = GetStartupParams.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ error: "Invalid params" });
  }
  const [startup] = await db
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
    .where(eq(startupsTable.id, params.data.id));

  if (!startup) return res.status(404).json({ error: "Startup not found" });
  return res.json(startup);
});

router.put("/:id", async (req, res) => {
  const params = UpdateStartupParams.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ error: "Invalid params" });
  }
  const body = UpdateStartupBody.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "Invalid body", details: body.error });
  }
  const updateData: Record<string, unknown> = { ...body.data };
  if (body.data.fundingGoal !== undefined) {
    updateData.fundingGoal = body.data.fundingGoal?.toString();
  }
  if (body.data.fundingRaised !== undefined) {
    updateData.fundingRaised = body.data.fundingRaised?.toString();
  }

  const [updated] = await db
    .update(startupsTable)
    .set(updateData)
    .where(eq(startupsTable.id, params.data.id))
    .returning();

  if (!updated) return res.status(404).json({ error: "Startup not found" });

  const [founder] = await db.select().from(usersTable).where(eq(usersTable.id, updated.founderId));
  const [{ count }] = await db.select({ count: sql<number>`count(*)`.mapWith(Number) }).from(interestsTable).where(eq(interestsTable.startupId, updated.id));

  return res.json({
    ...updated,
    founderName: founder?.name ?? null,
    founderAvatarUrl: founder?.avatarUrl ?? null,
    interestCount: count,
  });
});

router.delete("/:id", async (req, res) => {
  const params = DeleteStartupParams.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ error: "Invalid params" });
  }
  await db.delete(startupsTable).where(eq(startupsTable.id, params.data.id));
  return res.status(204).send();
});

export default router;
