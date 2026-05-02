import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateUserBody, UpdateUserBody, ListUsersQueryParams, GetUserParams, UpdateUserParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const query = ListUsersQueryParams.safeParse(req.query);
  if (!query.success) {
    return res.status(400).json({ error: "Invalid query params" });
  }
  const { role, sector, limit, offset } = query.data;

  let q = db.select().from(usersTable).$dynamic();
  const conditions = [];
  if (role) conditions.push(eq(usersTable.role, role));
  if (sector) conditions.push(eq(usersTable.sector, sector));

  const { and } = await import("drizzle-orm");
  if (conditions.length > 0) {
    q = q.where(and(...conditions));
  }

  const users = await q.limit(limit ?? 20).offset(offset ?? 0);
  return res.json(users);
});

router.post("/", async (req, res) => {
  const body = CreateUserBody.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "Invalid body", details: body.error });
  }
  const [user] = await db.insert(usersTable).values(body.data).returning();
  return res.status(201).json(user);
});

router.get("/:id", async (req, res) => {
  const params = GetUserParams.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ error: "Invalid params" });
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, params.data.id));
  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json(user);
});

router.put("/:id", async (req, res) => {
  const params = UpdateUserParams.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ error: "Invalid params" });
  }
  const body = UpdateUserBody.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "Invalid body", details: body.error });
  }
  const [user] = await db
    .update(usersTable)
    .set(body.data)
    .where(eq(usersTable.id, params.data.id))
    .returning();
  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json(user);
});

export default router;
