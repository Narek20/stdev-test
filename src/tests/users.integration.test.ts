import { AuthService } from "../services/auth.service";
import { UsersService } from "../services/users.service";

import { initTestDB, destroyTestDB, startTx, rollbackTx } from "./helpers/db";

describe("UsersService (integration)", () => {
  beforeAll(async () => {
    await initTestDB();
  });

  afterAll(async () => {
    await destroyTestDB();
  });

  test("search excludes current user", async () => {
    const qr = await startTx();
    try {
      const auth = new AuthService(qr.manager);
      const users = new UsersService(qr.manager);

      const me = await auth.register({
        email: "me@test.com",
        password: "Password123!",
        firstName: "Narek",
        lastName: "Me",
        age: 23,
      });

      await auth.register({
        email: "other@test.com",
        password: "Password123!",
        firstName: "Sasha",
        lastName: "Other",
        age: 24,
      });

      const res = await users.search({
        page: 1,
        limit: 20,
        excludeUserId: me.id,
      });

      expect(res.items.find((u) => u.id === me.id)).toBeUndefined();
      expect(res.total).toBe(1);
    } finally {
      await rollbackTx(qr);
    }
  });

  test("search by firstName (ILIKE partial)", async () => {
    const qr = await startTx();
    try {
      const auth = new AuthService(qr.manager);
      const users = new UsersService(qr.manager);

      await auth.register({
        email: "sasha@test.com",
        password: "Password123!",
        firstName: "Sasha",
        lastName: "B",
        age: 24,
      });

      const res = await users.search({
        page: 1,
        limit: 20,
        firstName: "sa",
      });

      expect(res.total).toBe(1);
      expect(res.items[0].firstName).toBe("Sasha");
    } finally {
      await rollbackTx(qr);
    }
  });

  test("search by lastName", async () => {
    const qr = await startTx();
    try {
      const auth = new AuthService(qr.manager);
      const users = new UsersService(qr.manager);

      await auth.register({
        email: "x@test.com",
        password: "Password123!",
        firstName: "X",
        lastName: "Smith",
        age: 30,
      });

      const res = await users.search({
        page: 1,
        limit: 20,
        lastName: "smi",
      });

      expect(res.total).toBe(1);
      expect(res.items[0].lastName).toBe("Smith");
    } finally {
      await rollbackTx(qr);
    }
  });

  test("search by age exact match", async () => {
    const qr = await startTx();
    try {
      const auth = new AuthService(qr.manager);
      const users = new UsersService(qr.manager);

      await auth.register({
        email: "age1@test.com",
        password: "Password123!",
        firstName: "A",
        lastName: "A",
        age: 24,
      });

      await auth.register({
        email: "age2@test.com",
        password: "Password123!",
        firstName: "B",
        lastName: "B",
        age: 25,
      });

      const res = await users.search({
        page: 1,
        limit: 20,
        age: 24,
      });

      expect(res.total).toBe(1);
      expect(res.items[0].age).toBe(24);
    } finally {
      await rollbackTx(qr);
    }
  });

  test("search by combination + pagination", async () => {
    const qr = await startTx();
    try {
      const auth = new AuthService(qr.manager);
      const users = new UsersService(qr.manager);

      // 3 matching users
      for (let i = 0; i < 3; i++) {
        await auth.register({
          email: `m${i}@test.com`,
          password: "Password123!",
          firstName: "John",
          lastName: "Doe",
          age: 20,
        });
      }

      // non-matching
      await auth.register({
        email: `no@test.com`,
        password: "Password123!",
        firstName: "Jane",
        lastName: "Doe",
        age: 20,
      });

      const page1 = await users.search({
        page: 1,
        limit: 2,
        firstName: "jo",
        lastName: "do",
        age: 20,
      });

      expect(page1.total).toBe(3);
      expect(page1.items).toHaveLength(2);

      const page2 = await users.search({
        page: 2,
        limit: 2,
        firstName: "jo",
        lastName: "do",
        age: 20,
      });

      expect(page2.items).toHaveLength(1);
    } finally {
      await rollbackTx(qr);
    }
  });
});
