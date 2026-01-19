import type { MigrationInterface, QueryRunner } from "typeorm";

export class InitSocialSchema17000000000001768824910657 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Needed for gen_random_uuid()
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);

    // Users
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" varchar(255) NOT NULL,
        "password_hash" varchar(255) NOT NULL,
        "first_name" varchar(80) NOT NULL,
        "last_name" varchar(80) NOT NULL,
        "age" integer NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "pk_users_id" PRIMARY KEY ("id"),
        CONSTRAINT "ux_users_email" UNIQUE ("email"),
        CONSTRAINT "ck_users_age" CHECK ("age" >= 0 AND "age" <= 150)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "ix_users_first_last" ON "users" ("first_name", "last_name")
    `);

    // Friendship status enum
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'friendship_status') THEN
          CREATE TYPE "friendship_status" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED');
        END IF;
      END$$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "friendships" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "requester_id" uuid NOT NULL,
        "addressee_id" uuid NOT NULL,
        "status" "friendship_status" NOT NULL DEFAULT 'PENDING',
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),

        CONSTRAINT "pk_friendships_id" PRIMARY KEY ("id"),
        CONSTRAINT "ck_friendships_not_self" CHECK ("requester_id" <> "addressee_id"),
        CONSTRAINT "ux_friendships_directed_pair" UNIQUE ("requester_id", "addressee_id"),

        CONSTRAINT "fk_friendships_requester" FOREIGN KEY ("requester_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_friendships_addressee" FOREIGN KEY ("addressee_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Indexes for listing incoming/outgoing requests fast
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "ix_friendships_addressee_status" ON "friendships" ("addressee_id", "status")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "ix_friendships_requester_status" ON "friendships" ("requester_id", "status")
    `);

    // blocks A->B pending/accepted if B->A pending/accepted exists
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "ux_friendships_active_pair" 
      ON "friendships" (
        LEAST("requester_id","addressee_id"),
        GREATEST("requester_id","addressee_id")
      )
      WHERE "status" IN ('PENDING', 'ACCEPTED')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "ux_friendships_active_pair"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "ix_friendships_requester_status"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "ix_friendships_addressee_status"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "friendships"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "friendship_status"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "ix_users_first_last"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
  }
}
