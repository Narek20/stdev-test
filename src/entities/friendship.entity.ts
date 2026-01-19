import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
  Index,
  Check,
} from "typeorm";

import { User } from "./user.entity";

export enum FriendshipStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  DECLINED = "DECLINED",
}

@Entity({ name: "friendships" })
@Unique("ux_friendships_directed_pair", ["requesterId", "addresseeId"])
@Check(`"requester_id" <> "addressee_id"`)
@Index("ix_friendships_addressee_status", ["addresseeId", "status"])
@Index("ix_friendships_requester_status", ["requesterId", "status"])
export class Friendship {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "requester_id", type: "uuid" })
  requesterId!: string;

  @Column({ name: "addressee_id", type: "uuid" })
  addresseeId!: string;

  @Column({
    type: "enum",
    enum: FriendshipStatus,
    enumName: "friendship_status",
    default: FriendshipStatus.PENDING,
  })
  status!: FriendshipStatus;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;

  @ManyToOne(() => User, (u) => u.outgoingFriendRequests, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "requester_id" })
  requester!: User;

  @ManyToOne(() => User, (u) => u.incomingFriendRequests, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "addressee_id" })
  addressee!: User;
}
