import bcrypt from "bcryptjs";
import type { EntityManager, Repository } from "typeorm";

import dataSource from "../database/dataSource";
import { User } from "../entities/user.entity";
import type { HttpError } from "../types/http-error";
import { signAccessToken } from "../utils/jwt";

export class AuthService {
  private usersRepo: Repository<User>;

  constructor(private manager: EntityManager = dataSource.manager) {
    this.usersRepo = this.manager.getRepository(User);
  }

  private boom(status: number, message: string): HttpError {
    const err = new Error(message) as HttpError;
    err.status = status;
    return err;
  }

  async register(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    age: number;
  }) {
    const email = input.email.trim().toLowerCase();

    const existing = await this.usersRepo.findOne({ where: { email } });
    if (existing) throw this.boom(409, "Email already in use");

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = this.usersRepo.create({
      email,
      passwordHash,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      age: input.age,
    });

    const saved = await this.usersRepo.save(user);

    return {
      id: saved.id,
      email: saved.email,
      firstName: saved.firstName,
      lastName: saved.lastName,
      age: saved.age,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }

  async login(input: { email: string; password: string }) {
    const email = input.email.trim().toLowerCase();

    const user = await this.usersRepo.findOne({ where: { email } });
    if (!user) throw this.boom(401, "Invalid credentials");

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) throw this.boom(401, "Invalid credentials");

    return {
      accessToken: signAccessToken(user.id),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        age: user.age,
      },
    };
  }
}
