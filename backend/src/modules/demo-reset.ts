import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import mysql, { type RowDataPacket } from 'mysql2/promise';

export function createDemoResetRouter(): Router {
  const router = Router();
  let resetting = false;

  router.post('/demo/reset', async (_request, response, next) => {
    if (resetting) {
      response.status(409).json({
        error: {
          code: 'DEMO_RESET_BUSY',
          message: 'Demo is resetting. Please try again.',
        },
      });
      return;
    }

    resetting = true;
    let connection: mysql.Connection | undefined;

    try {
      if (process.env.DB_NAME !== 'drone_monitoring_frontend') {
        throw new Error(
          'Demo reset requires DB_NAME=drone_monitoring_frontend.',
        );
      }

      // Local: chạy từ backend/.
      // Docker production: chạy từ /app.
      const seedPath = resolve(
        process.cwd(),
        process.env.NODE_ENV === 'production'
          ? 'data/seed.sql'
          : '../data/seed.sql',
      );

      const seed = await readFile(seedPath, 'utf8');
      const seedStatements = seed
        .replace(/^START TRANSACTION;\s*$/gm, '')
        .replace(/^COMMIT;\s*$/gm, '');

      connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT ?? 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        multipleStatements: true,
      });

      const [metadata] = await connection.query<RowDataPacket[]>(
        'SELECT build_id FROM data_pack_metadata WHERE id = 1',
      );

      if (
        metadata[0]?.build_id !==
        'DRONE-DATA-2.1.0-R6-20261109'
      ) {
        throw new Error('Demo reset requires the R6 data pack.');
      }

      await connection.beginTransaction();

      const tables = [
        'component_findings',
        'flight_events',
        'demo_runs',
        'alerts',
        'alert_rule_catalog',
        'telemetry',
        'flights',
        'weather_checks',
        'weather_demo_profiles',
        'waypoints',
        'missions',
        'simulation_scenarios',
        'drone_components',
        'component_catalog',
        'drones',
        'drone_models',
        'data_pack_metadata',
      ];

      for (const table of tables) {
        await connection.query(`DELETE FROM \`${table}\``);
      }

      await connection.query(seedStatements);
      await connection.query(process.env.NODE_ENV === 'production'
        ? 'CALL verify_demo_waypoints_13()'
        : 'CALL verify_frontend_demo()');
      await connection.commit();

      response.setHeader('Cache-Control', 'no-store');
      response.json({
        data: {
          reset: true,
        },
      });
    } catch (error) {
      if (connection) {
        await connection.rollback().catch(() => undefined);
      }

      next(error);
    } finally {
      if (connection) {
        await connection.end().catch(() => undefined);
      }

      resetting = false;
    }
  });

  return router;
}