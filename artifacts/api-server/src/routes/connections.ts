import { Router } from "express";
import { db } from "@workspace/db";
import { connectionsTable, usersTable } from "@workspace/db";
import { eq, or, and } from "drizzle-orm";
import {
  CreateConnectionBody,
  UpdateConnectionBody,
  ListConnectionsQueryParams,
  UpdateConnectionParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const query = ListConnectionsQueryParams.safeParse(req.query);
  if (!query.success) {
    return res.status(400).json({ error: "Invalid query params" });
  }
  const { userId, status } = query.data;

  const conditions = [
    or(eq(connectionsTable.requesterId, userId), eq(connectionsTable.receiverId, userId))!,
  ];
  if (status) conditions.push(eq(connectionsTable.status, status));

  const conns = await db.select().from(connectionsTable).where(and(...conditions));

  const userIds = new Set<number>();
  for (const c of conns) {
    userIds.add(c.requesterId);
    userIds.add(c.receiverId);
  }

  const users = await db.select().from(usersTable).where(
    or(...[...userIds].map((id) => eq(usersTable.id, id)))!
  );
  const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

  return res.json(
    conns.map((c) => ({
      ...c,
      requesterName: userMap[c.requesterId]?.name ?? null,
      requesterAvatarUrl: userMap[c.requesterId]?.avatarUrl ?? null,
      receiverName: userMap[c.receiverId]?.name ?? null,
      receiverAvatarUrl: userMap[c.receiverId]?.avatarUrl ?? null,
    }))
  );
});

router.post("/", async (req, res) => {
  const body = CreateConnectionBody.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "Invalid body", details: body.error });
  }
  const [conn] = await db.insert(connectionsTable).values(body.data).returning();

  const [requester] = await db.select().from(usersTable).where(eq(usersTable.id, conn.requesterId));
  const [receiver] = await db.select().from(usersTable).where(eq(usersTable.id, conn.receiverId));

  return res.status(201).json({
    ...conn,
    requesterName: requester?.name ?? null,
    requesterAvatarUrl: requester?.avatarUrl ?? null,
    receiverName: receiver?.name ?? null,
    receiverAvatarUrl: receiver?.avatarUrl ?? null,
  });
});

router.put("/:id", async (req, res) => {
  const params = UpdateConnectionParams.safeParse(req.params);
  if (!params.success) {
    return res.status(400).json({ error: "Invalid params" });
  }
  const body = UpdateConnectionBody.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "Invalid body", details: body.error });
  }
  const [conn] = await db
    .update(connectionsTable)
    .set({ status: body.data.status })
    .where(eq(connectionsTable.id, params.data.id))
    .returning();

  if (!conn) return res.status(404).json({ error: "Connection not found" });

  const [requester] = await db.select().from(usersTable).where(eq(usersTable.id, conn.requesterId));
  const [receiver] = await db.select().from(usersTable).where(eq(usersTable.id, conn.receiverId));

  return res.json({
    ...conn,
    requesterName: requester?.name ?? null,
    requesterAvatarUrl: requester?.avatarUrl ?? null,
    receiverName: receiver?.name ?? null,
    receiverAvatarUrl: receiver?.avatarUrl ?? null,
  });
});

export default router;
