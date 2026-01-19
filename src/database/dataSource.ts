import "reflect-metadata";
import { DataSource } from "typeorm";

import env from "../environment/env";

const dataSource = new DataSource({
  type: "postgres",
  host: env.databaseHost,
  port: env.databasePort ? Number(env.databasePort) : 5432,
  username: env.databaseUsername,
  password: env.databasePassword,
  database: env.databaseName,
  entities: [__dirname + "/../entities/*.{ts,js}"],
  migrations: [__dirname + "/../migrations/*.{ts,js}"],
  synchronize: false,
});

export default dataSource;
