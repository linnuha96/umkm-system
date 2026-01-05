// api/db.js - Database Connection
import { createClient } from '@libsql/client';

let db = null;

export function getDb() {
  if (!db) {
    db = createClient({
      url: process.env.TURSO_DATABASE_URL || 'file:local.db',
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return db;
}

// Helper untuk query dengan error handling
export async function query(sql, params = []) {
  try {
    const db = getDb();
    const result = await db.execute({ sql, args: params });
    return { success: true, data: result.rows };
  } catch (error) {
    console.error('Database query error:', error);
    return { success: false, error: error.message };
  }
}

// Helper untuk insert dan return ID
export async function insert(sql, params = []) {
  try {
    const db = getDb();
    const result = await db.execute({ sql, args: params });
    return { success: true, id: result.lastInsertRowid };
  } catch (error) {
    console.error('Database insert error:', error);
    return { success: false, error: error.message };
  }
}

// Helper untuk update/delete
export async function execute(sql, params = []) {
  try {
    const db = getDb();
    await db.execute({ sql, args: params });
    return { success: true };
  } catch (error) {
    console.error('Database execute error:', error);
    return { success: false, error: error.message };
  }
}

export default getDb;