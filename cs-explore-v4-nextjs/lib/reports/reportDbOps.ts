// lib/reports/reportDbOps.ts
import { db } from '@/lib/db/db';

export async function saveToDb(model: keyof typeof db, data: any) {
  try {
    const table = (db as any)[model];
    const saved = await table.create({ data });
    return saved;
  } catch (err) {
    console.error(`[saveToDb] Error saving ${String(model)}:`, err);
    return null;
  }
}

export async function updateInDb(model: keyof typeof db, where: any, data: any) {
  try {
    const table = (db as any)[model];
    const updated = await table.update({ where, data });
    return updated;
  } catch (err) {
    console.error(`[updateInDb] Error updating ${String(model)}:`, err);
    return null;
  }
}
