import { Router } from "express";
import { db } from "@workspace/db";
import { interestsTable, usersTable, startupsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateInterestBody, ListInterestsQueryParams, DeleteInterestParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const query = ListInterestsQueryParams.safeParse(req.query);
  if (!query.success) {
    return res.status(400).json({ error: "Invalid query params" });
  }
  const { investorId, startupId } = query.data;

  const conditions = [];
  if (investorId) conditions.push(eq(interestsTable.investorId, investorId));
  if (startupId) conditions.push(eq(interestsTable.startupId, startupId));

  let q = db.select().from(interestsTable).$dynamic();
  if (conditions.length > 0) {
    q = q.where(and(...conditions));
  }
  const interests = await q;

  const investorIds = [...new Set(interests.map((i) => i.investorId))];
  const startupIds = [...new Set(interests.map((i) => i.startupId))];

  const investors = investorIds.length > 0
    ? await db.select().from(usersTable).where(
        investorIds.length === 1
          ? eq(usersTable.id, investorIds[0])
          : eq(usersTable.id, investorIds[0])
      )
    : [];

  const startups = startupIds.length > 0
    ? await db.select().from(startupsTable).where(
        startupIds.length === 1
          ? eq(startupsTable.id, startupIds[0])
          : eq(startupsTable.id, startupIds[0])
      )
    : [];

  const investorMap = Object.fromEntries(investors.map((u) => [u.id, u]));
  const startupMap = Object.fromEntries(startups.map((s) => [s.id, s]));

  return res.json(
    interests.map((i) => ({
      ...i,
      investorName: investorMap[i.investorId]?.name ?? null,
      startupName: startupMap[i.startupId]?.name ?? null,
    }))
  );
});

router.post("/", async (req, res) => {
  const body = CreateInterestBody.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "Invalid body", details: body.error });
  }
  const [interest] = await db.insert(interestsTable).values(body.data).returning();
  const [investor] = await db.select().from(usersTable).where(eq(usersTable.id, interest.investorId));
  const [startup] = await db.select().from(startupsTable).where(eq(startupsTable.id, interest.startupId));

  return res.status(201).json({
    ...interest,
    investorName: investor?.name ?? null,
    startupName: startup?.name ?? null,
  });
});

router.delete("/:id", async (req, res) => {
  const params = DeleteInterestParams.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ error: "Invalid params" });
  }
  await db.delete(interestsTable).where(eq(interestsTable.id, params.data.id));
  return res.status(204).send();
});

export default router;
