import { AuthService } from "../services/auth.service";

import { initTestDB, destroyTestDB, startTx, rollbackTx } from "./helpers/db";

describe("AuthService (integration)", () => {
  beforeAll(async () => {
    await initTestDB();
  });

  afterAll(async () => {
    await destroyTestDB();
  });

  test("register + login success", async () => {
    const qr = await startTx();
    try {
      const auth = new AuthService(qr.manager);

      const user = await auth.register({
        email: "a@test.com",
        password: "Password123!",
        firstName: "Narek",
        lastName: "A",
        age: 23,
      });

      expect(user.email).toBe("a@test.com");
      expect(user).toHaveProperty("id");

      const login = await auth.login({
        email: "a@test.com",
        password: "Password123!",
      });

      expect(login).toHaveProperty("accessToken");
      expect(login.user.email).toBe("a@test.com");
    } finally {
      await rollbackTx(qr);
    }
  });

  test("register duplicate email -> 409", async () => {
    const qr = await startTx();
    try {
      const auth = new AuthService(qr.manager);

      await auth.register({
        email: "dup@test.com",
        password: "Password123!",
        firstName: "A",
        lastName: "A",
        age: 20,
      });

      await expect(
        auth.register({
          email: "dup@test.com",
          password: "Password123!",
          firstName: "B",
          lastName: "B",
          age: 21,
        }),
      ).rejects.toMatchObject({ status: 409 });
    } finally {
      await rollbackTx(qr);
    }
  });
});
