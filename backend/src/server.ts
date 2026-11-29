import 'dotenv/config';
import { setTimeout as delay } from 'node:timers/promises';
import { createApp } from './app';
import { createDatabase } from './config/database';
import { readConfig } from './config/env';

async function main(): Promise<void> {
  const config = readConfig(process.env);
  const database = createDatabase(config.database);

  const webRoot = process.env.DEMO_WEB_ROOT;
  const attempts = webRoot ? 6 : 1;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await database.query('SELECT 1');
      break;
    } catch {
      if (attempt === attempts) {
        await database.end();
        throw new Error(
          'Could not connect to MySQL. Check database settings and that MySQL is running.',
        );
      }
      await delay(2_000);
    }
  }

  const server = createApp(database, webRoot).listen(config.port, () => {
    console.info(`API listening on port ${config.port}`);
  });

  function shutdown(): void {
    server.close(() => {
      void database.end();
    });
  }

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Failed to start API');
  process.exitCode = 1;
});
