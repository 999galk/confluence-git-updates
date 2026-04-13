// lib/reports/reportDbOps.ts
import { db } from '@/lib/db/db';

export async function saveToDb(model: keyof typeof db, data: any) {
  try {
    const target = db[model] as any;
    if (typeof target?.create !== 'function') {
      throw new Error(`Model '${String(model)}' does not support 'create'`);
    }
    const saved = await target.create({ data });
    return saved;
  } catch (err) {
    console.error(`[saveToDb] Error saving ${String(model)}:`, err);
    return null;
  }
}

export async function updateInDb(model: keyof typeof db, where: any, data: any) {
  try {
    const target = db[model] as any;
    if (typeof target?.update !== 'function') {
      throw new Error(`Model '${String(model)}' does not support 'update'`);
    }
    const updated = await target.update({
      where,
      data,
    });
    return updated;
  } catch (err) {
    console.error(`[updateInDb] Error updating ${String(model)}:`, err);
    return null;
  }
}
