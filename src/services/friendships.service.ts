import type { EntityManager, Repository } from "typeorm";

import dataSource from "../database/dataSource";
import { Friendship, FriendshipStatus } from "../entities/friendship.entity";
import { User } from "../entities/user.entity";
import type { HttpError } from "../types/http-error";

export class FriendshipsService {
  private friendshipsRepo: Repository<Friendship>;
  private usersRepo: Repository<User>;

  constructor(private manager: EntityManager = dataSource.manager) {
    this.friendshipsRepo = this.manager.getRepository(Friendship);
    this.usersRepo = this.manager.getRepository(User);
  }

  private boom(status: number, message: string): HttpError {
    const err = new Error(message) as HttpError;
    err.status = status;
    return err;
  }

  // Checks both directions to prevent duplicates and already-friends cases
  private async findActiveBetween(a: string, b: string) {
    return this.friendshipsRepo
      .createQueryBuilder("f")
      .where(
        `(
        (f.requesterId = :a AND f.addresseeId = :b)
        OR
        (f.requesterId = :b AND f.addresseeId = :a)
      )`,
        { a, b },
      )
      .andWhere("f.status IN (:...st)", {
        st: [FriendshipStatus.PENDING, FriendshipStatus.ACCEPTED],
      })
      .getOne();
  }

  async sendRequest(meId: string, targetUserId: string) {
    if (meId === targetUserId) throw this.boom(400, "You cannot add yourself");

    const target = await this.usersRepo.findOne({
      where: { id: targetUserId },
    });
    if (!target) throw this.boom(404, "User not found");

    const existing = await this.findActiveBetween(meId, targetUserId);
    if (existing) {
      if (existing.status === FriendshipStatus.ACCEPTED) throw this.boom(409, "Already friends");
      throw this.boom(409, "Friend request already exists");
    }

    const request = this.friendshipsRepo.create({
      requesterId: meId,
      addresseeId: targetUserId,
      status: FriendshipStatus.PENDING,
    });

    try {
      return await this.friendshipsRepo.save(request);
    } catch (e: unknown) {
      const dbErr = e as { code?: string };

      if (dbErr.code === "23505") {
        const existing2 = await this.findActiveBetween(meId, targetUserId);
        if (existing2?.status === FriendshipStatus.ACCEPTED) {
          throw this.boom(409, "Already friends");
        }
        throw this.boom(409, "Friend request already exists");
      }

      throw e;
    }
  }

  async listIncoming(meId: string) {
    const list = await this.friendshipsRepo.find({
      where: { addresseeId: meId, status: FriendshipStatus.PENDING },
      relations: { requester: true },
      order: { createdAt: "DESC" },
    });

    return list.map((f) => ({
      id: f.id,
      status: f.status,
      createdAt: f.createdAt,
      requester: {
        id: f.requester.id,
        email: f.requester.email,
        firstName: f.requester.firstName,
        lastName: f.requester.lastName,
        age: f.requester.age,
      },
    }));
  }

  async listOutgoing(meId: string) {
    const list = await this.friendshipsRepo.find({
      where: { requesterId: meId, status: FriendshipStatus.PENDING },
      relations: { addressee: true },
      order: { createdAt: "DESC" },
    });

    return list.map((f) => ({
      id: f.id,
      status: f.status,
      createdAt: f.createdAt,
      addressee: {
        id: f.addressee.id,
        email: f.addressee.email,
        firstName: f.addressee.firstName,
        lastName: f.addressee.lastName,
        age: f.addressee.age,
      },
    }));
  }

  async accept(meId: string, requestId: string) {
    const f = await this.friendshipsRepo.findOne({ where: { id: requestId } });
    if (!f) throw this.boom(404, "Request not found");

    if (f.addresseeId !== meId) throw this.boom(403, "Forbidden");
    if (f.status !== FriendshipStatus.PENDING) throw this.boom(409, "Request is not pending");

    f.status = FriendshipStatus.ACCEPTED;
    return this.friendshipsRepo.save(f);
  }

  async decline(meId: string, requestId: string) {
    const f = await this.friendshipsRepo.findOne({ where: { id: requestId } });
    if (!f) throw this.boom(404, "Request not found");

    if (f.addresseeId !== meId) throw this.boom(403, "Forbidden");
    if (f.status !== FriendshipStatus.PENDING) throw this.boom(409, "Request is not pending");

    f.status = FriendshipStatus.DECLINED;
    return this.friendshipsRepo.save(f);
  }

  async listFriends(meId: string) {
    const list = await this.friendshipsRepo
      .createQueryBuilder("f")
      .leftJoinAndSelect("f.requester", "requester")
      .leftJoinAndSelect("f.addressee", "addressee")
      .where("(f.requesterId = :me OR f.addresseeId = :me)", { me: meId })
      .andWhere("f.status = :st", { st: FriendshipStatus.ACCEPTED })
      .orderBy("f.updatedAt", "DESC")
      .getMany();

    return list.map((f) => {
      const other = f.requesterId === meId ? f.addressee : f.requester;
      return {
        friendshipId: f.id,
        since: f.updatedAt,
        user: {
          id: other.id,
          email: other.email,
          firstName: other.firstName,
          lastName: other.lastName,
          age: other.age,
        },
      };
    });
  }
}
