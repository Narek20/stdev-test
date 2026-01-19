import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from "typeorm";

import { Friendship } from "./friendship.entity";

@Entity({ name: "users" })
@Index("ix_users_first_last", ["firstName", "lastName"])
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  @Column({ name: "password_hash", type: "varchar", length: 255 })
  passwordHash!: string;

  @Column({ name: "first_name", type: "varchar", length: 80 })
  firstName!: string;

  @Column({ name: "last_name", type: "varchar", length: 80 })
  lastName!: string;

  @Column({ type: "int" })
  age!: number;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;

  // Friend requests I sent
  @OneToMany(() => Friendship, (f) => f.requester)
  outgoingFriendRequests!: Friendship[];

  // Friend requests I received
  @OneToMany(() => Friendship, (f) => f.addressee)
  incomingFriendRequests!: Friendship[];
}
