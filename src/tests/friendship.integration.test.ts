import { FriendshipStatus } from "../entities/friendship.entity";
import { AuthService } from "../services/auth.service";
import { FriendshipsService } from "../services/friendships.service";

import { initTestDB, destroyTestDB, startTx, rollbackTx } from "./helpers/db";

describe("FriendshipsService (integration)", () => {
  beforeAll(async () => {
    await initTestDB();
  });

  afterAll(async () => {
    await destroyTestDB();
  });

  test("A sends request to B, B accepts, A cannot re-request (Already friends)", async () => {
    const qr = await startTx();
    try {
      const auth = new AuthService(qr.manager);
      const friends = new FriendshipsService(qr.manager);

      const a = await auth.register({
        email: "a@test.com",
        password: "Password123!",
        firstName: "Narek",
        lastName: "A",
        age: 23,
      });

      const b = await auth.register({
        email: "b@test.com",
        password: "Password123!",
        firstName: "Sasha",
        lastName: "B",
        age: 24,
      });

      const req = await friends.sendRequest(a.id, b.id);
      expect(req.status).toBe(FriendshipStatus.PENDING);

      const accepted = await friends.accept(b.id, req.id);
      expect(accepted.status).toBe(FriendshipStatus.ACCEPTED);

      await expect(friends.sendRequest(a.id, b.id)).rejects.toMatchObject({
        status: 409,
        message: "Already friends",
      });
    } finally {
      await rollbackTx(qr);
    }
  });

  test("reverse duplicate request blocked (Friend request already exists)", async () => {
    const qr = await startTx();
    try {
      const auth = new AuthService(qr.manager);
      const friends = new FriendshipsService(qr.manager);

      const a = await auth.register({
        email: "a2@test.com",
        password: "Password123!",
        firstName: "A2",
        lastName: "A2",
        age: 20,
      });

      const b = await auth.register({
        email: "b2@test.com",
        password: "Password123!",
        firstName: "B2",
        lastName: "B2",
        age: 21,
      });

      await friends.sendRequest(a.id, b.id);

      await expect(friends.sendRequest(b.id, a.id)).rejects.toMatchObject({
        status: 409,
      });
    } finally {
      await rollbackTx(qr);
    }
  });
});
