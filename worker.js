import { DurableObject } from "cloudflare:workers";

const repositories = {
  "berningb/pixel-cards": "cards",
  "berningb/pixel-backpack": "backpack",
  "berningb/pixel-holdout": "holdout",
  "berningb/wirebound": "wirebound",
  "berningb/pixel-front": "front",
  "berningb/pixel-penitentiary": "prison",
  "berningb/pixel-hearth": "colony",
  "berningb/hearth": "hearth",
  "berningb/age-of-pixel": "pixel",
  "berningb/misty-isles": "isles",
  "berningb/fish-wars": "fish",
  "berningb/vortex-wars": "vortex",
};
const chunkSize = 512 * 1024;

export class ProjectUpdates extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS dates (project TEXT PRIMARY KEY, updated INTEGER)",
    );
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS demo (part INTEGER PRIMARY KEY, bytes BLOB)",
    );
  }

  dates() {
    return Object.fromEntries(
      this.sql
        .exec("SELECT * FROM dates")
        .toArray()
        .map((row) => [row.project, row.updated]),
    );
  }

  update(project, updated, zip) {
    if (this.dates()[project] >= updated) return;
    this.ctx.storage.transactionSync(() => {
      if (zip) {
        this.sql.exec("DELETE FROM demo");
        for (let i = 0; i < zip.byteLength; i += chunkSize) {
          this.sql.exec(
            "INSERT INTO demo VALUES (?, ?)",
            i,
            zip.slice(i, i + chunkSize),
          );
        }
      }
      this.sql.exec(
        "INSERT OR REPLACE INTO dates VALUES (?, ?)",
        project,
        updated,
      );
    });
  }

  download() {
    const rows = this.sql
      .exec("SELECT bytes FROM demo ORDER BY part")
      .toArray();
    if (!rows.length) return null;
    return new Response(new Blob(rows.map((row) => row.bytes)), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="bender-arena.zip"',
        "Cache-Control": "no-store",
      },
    });
  }
}

async function githubPush(request, secret, projects) {
  const signature = request.headers.get("X-Hub-Signature-256");
  if (!secret || !/^sha256=[a-f0-9]{64}$/.test(signature))
    return new Response(null, { status: 403 });
  const bytes = await request.arrayBuffer();
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const digest = Uint8Array.from(signature.slice(7).match(/../g), (hex) =>
    parseInt(hex, 16),
  );
  if (!(await crypto.subtle.verify("HMAC", key, digest, bytes)))
    return new Response(null, { status: 403 });
  const event = JSON.parse(new TextDecoder().decode(bytes));
  const project = repositories[event.repository?.full_name];
  if (
    project &&
    !event.deleted &&
    event.ref === "refs/heads/" + event.repository.default_branch
  ) {
    const pushed = event.repository.pushed_at;
    const updated =
      typeof pushed === "number" ? pushed * 1000 : Date.parse(pushed);
    if (!Number.isFinite(updated)) return new Response(null, { status: 400 });
    await projects.update(project, updated);
  }
  return new Response(null, { status: 204 });
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const projects = env.PROJECTS.getByName("portfolio");
    if (request.method === "POST" && path === "/api/github") {
      return githubPush(request, env.GITHUB_HOOK_SECRET, projects);
    }
    if (request.method === "POST" && path === "/api/demo") {
      if (
        !env.DEMO_KEY ||
        request.headers.get("Authorization") !== "Bearer " + env.DEMO_KEY
      ) {
        return new Response(null, { status: 403 });
      }
      const updated = Number(request.headers.get("X-Updated"));
      const size = Number(request.headers.get("Content-Length"));
      if (
        !Number.isSafeInteger(updated) ||
        updated <= 0 ||
        size < 100 ||
        size > 20_000_000
      ) {
        return new Response(null, { status: 400 });
      }
      const zip = await request.arrayBuffer();
      if (new DataView(zip).getUint32(0) !== 0x504b0304)
        return new Response(null, { status: 400 });
      await projects.update("bender", updated, zip);
      return new Response(null, { status: 204 });
    }
    if (path === "/api/projects") {
      const dates = await projects.dates();
      // Fish Wars has no push webhook yet. Cache its public metadata at the edge.
      try {
        const repo = await fetch(
          "https://api.github.com/repos/berningb/fish-wars",
          {
            headers: { "User-Agent": "poe-projects" },
            cf: { cacheEverything: true, cacheTtl: 600 },
            signal: AbortSignal.timeout(2500),
          },
        );
        if (repo.ok) {
          const pushed = Date.parse((await repo.json()).pushed_at);
          if (Number.isFinite(pushed))
            dates.fish = Math.max(pushed, dates.fish || 0);
        }
      } catch {
        // The embedded date remains available if GitHub is offline.
      }
      return Response.json(dates, {
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (path === "/bender-arena.zip") {
      const demo = await projects.download();
      if (demo) return demo;
    }
    return env.ASSETS.fetch(request);
  },
};
