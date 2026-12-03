import { Client } from "pg";
import { getCliConfig } from "@/src/shared/config";
import type { TransactionQuery, UnitOfWork } from "@/src/shared/application/ports";

export class PostgresUnitOfWork implements UnitOfWork {
  async run<T>(work: (transaction: TransactionQuery) => Promise<T>): Promise<T> {
    const config = getCliConfig();
    const client = new Client({ connectionString: config.postgresUrlNonPooling, ssl: { rejectUnauthorized: false } });
    await client.connect();
    try {
      await client.query("BEGIN");
      const transaction: TransactionQuery = {
        query: async <Row = unknown>(sql: string, values?: readonly unknown[]) => {
          const result = await client.query(sql, values as unknown[] | undefined);
          return { rows: result.rows as Row[], rowCount: result.rowCount };
        },
      };
      const result = await work(transaction);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      await client.end();
    }
  }
}
