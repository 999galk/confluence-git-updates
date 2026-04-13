// lib/db/dbDebug.ts
export function debugDatabaseUrl(envVarName = "DATABASE_URL") {
  const raw = process.env[envVarName];

  if (!raw) {
    console.error(`[DB DEBUG] ${envVarName} is MISSING`);
    return { ok: false as const };
  }

  // redact password safely but keep host/port/db visible
  const redacted = raw.replace(/(\/\/[^:]+:)([^@]+)(@)/, "$1***$3");

//   console.log(`[DB DEBUG] ${envVarName} (redacted): ${redacted}`);

  try {
    // URL() parses standard URLs; Prisma URLs are usually compatible (mysql/postgres)
    const u = new URL(raw);

    // console.log(`[DB DEBUG] protocol: ${u.protocol}`);
    // console.log(`[DB DEBUG] user: ${u.username || "(none)"}`);
    // console.log(`[DB DEBUG] host: ${u.hostname || "(none)"}`);
    // console.log(`[DB DEBUG] port(raw): "${u.port}"`);
    // console.log(`[DB DEBUG] db name: ${u.pathname?.replace("/", "") || "(none)"}`);

    if (!u.port) {
      console.warn(`[DB DEBUG] port is EMPTY (Prisma may default, but your error suggests port is malformed)`);
    } else if (!/^\d+$/.test(u.port)) {
      console.error(`[DB DEBUG] port is NOT numeric: "${u.port}"`);
      return { ok: false as const };
    } else {
      const portNum = Number(u.port);
      if (portNum < 1 || portNum > 65535) {
        console.error(`[DB DEBUG] port out of range: ${portNum}`);
        return { ok: false as const };
      }
    //   console.log(`[DB DEBUG] port parsed OK: ${portNum}`);
    }

    return { ok: true as const };
  } catch (e: any) {
    console.error(`[DB DEBUG] Failed to parse ${envVarName}:`, e?.message || e);
    return { ok: false as const };
  }
}
