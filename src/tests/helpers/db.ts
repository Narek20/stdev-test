import type { QueryRunner } from "typeorm";

import dataSource from "../../database/dataSource";

export async function initTestDB() {
  if (!dataSource.isInitialized) {
    await dataSource.initialize();
  }

  await dataSource.runMigrations();
}

export async function destroyTestDB() {
  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }
}

export async function startTx(): Promise<QueryRunner> {
  const qr = dataSource.createQueryRunner();
  await qr.connect();
  await qr.startTransaction();
  return qr;
}

export async function rollbackTx(qr: QueryRunner) {
  try {
    await qr.rollbackTransaction();
  } finally {
    await qr.release();
  }
}
