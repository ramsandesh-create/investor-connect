import { Router } from "express";
import { db } from "@workspace/db";
import { messagesTable, usersTable } from "@workspace/db";
import { eq, and, or } from "drizzle-orm";
import { CreateMessageBody, ListMessagesQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const query = ListMessagesQueryParams.safeParse(req.query);
  if (!query.success) {
    return res.status(400).json({ error: "Invalid query params" });
  }
  const { senderId, receiverId } = query.data;

  const msgs = await db
    .select()
    .from(messagesTable)
    .where(
      or(
        and(eq(messagesTable.senderId, senderId), eq(messagesTable.receiverId, receiverId)),
        and(eq(messagesTable.senderId, receiverId), eq(messagesTable.receiverId, senderId))
      )
    );

  const userIds = new Set<number>();
  for (const m of msgs) {
    userIds.add(m.senderId);
  }
  const users = await db.select().from(usersTable).where(
    or(...[...userIds].map((id) => eq(usersTable.id, id)))!
  );
  const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

  return res.json(
    msgs.map((m) => ({
      ...m,
      senderName: userMap[m.senderId]?.name ?? null,
      senderAvatarUrl: userMap[m.senderId]?.avatarUrl ?? null,
    }))
  );
});

router.post("/", async (req, res) => {
  const body = CreateMessageBody.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "Invalid body", details: body.error });
  }
  const [msg] = await db.insert(messagesTable).values(body.data).returning();
  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, msg.senderId));

  return res.status(201).json({
    ...msg,
    senderName: sender?.name ?? null,
    senderAvatarUrl: sender?.avatarUrl ?? null,
  });
});

export default router;
