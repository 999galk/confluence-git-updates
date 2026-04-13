// lib/db/adoption-prisma.ts
import { PrismaClient as AdoptionClient } from '@/generated/adoption-client';

export const db = new AdoptionClient();
