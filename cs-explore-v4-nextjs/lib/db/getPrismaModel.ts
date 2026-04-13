// lib/db/getPrismaModel.ts

import { PrismaClient } from '@prisma/client';
import { db } from './db';

// List all models you actually use (from your Prisma schema)
type PrismaModelName = keyof PrismaClient;

export function getModel<T extends PrismaModelName>(model: T): PrismaClient[T] {
  return db[model];
}
