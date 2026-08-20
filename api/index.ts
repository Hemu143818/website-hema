import app from "../artifacts/api-server/src/app";
import { initDb } from "../lib/db/src/index";

let dbInitialized = false;

export default async function handler(req: any, res: any) {
  if (!dbInitialized) {
    try {
      await initDb();
      dbInitialized = true;
    } catch (err) {
      console.error("Database initialization warning:", err);
    }
  }
  return (app as any)(req, res);
}
