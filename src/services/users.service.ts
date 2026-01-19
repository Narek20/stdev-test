import type { EntityManager, Repository } from "typeorm";

import dataSource from "../database/dataSource";
import { User } from "../entities/user.entity";

export class UsersService {
  private usersRepo: Repository<User>;

  constructor(private manager: EntityManager = dataSource.manager) {
    this.usersRepo = this.manager.getRepository(User);
  }

  async search(params: {
    firstName?: string;
    lastName?: string;
    age?: number;
    page: number;
    limit: number;
    excludeUserId?: string;
  }) {
    const qb = this.usersRepo.createQueryBuilder("u");

    if (params.excludeUserId) {
      qb.andWhere("u.id <> :me", { me: params.excludeUserId });
    }

    if (params.firstName) {
      qb.andWhere("u.firstName ILIKE :fn", {
        fn: `%${params.firstName.trim()}%`,
      });
    }

    if (params.lastName) {
      qb.andWhere("u.lastName ILIKE :ln", {
        ln: `%${params.lastName.trim()}%`,
      });
    }

    if (typeof params.age === "number") {
      qb.andWhere("u.age = :age", { age: params.age });
    }

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await qb
      .orderBy("u.createdAt", "DESC")
      .skip(skip)
      .take(params.limit)
      .getManyAndCount();

    return {
      page: params.page,
      limit: params.limit,
      total,
      items: items.map((u) => ({
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        age: u.age,
        createdAt: u.createdAt,
      })),
    };
  }
}
