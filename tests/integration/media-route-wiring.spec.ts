import assert from "node:assert/strict";
import { mock, test } from "node:test";

mock.module("server-only", { namedExports: {} });

const originalEnvironment = {
  zveri: process.env.ZVERI_ENV,
  supabaseUrl: process.env.SUPABASE_URL,
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  storageBucket: process.env.SUPABASE_STORAGE_BUCKET,
};
process.env.ZVERI_ENV = "testing";
process.env.SUPABASE_URL = "https://synthetic.supabase.invalid";
process.env.SUPABASE_SERVICE_ROLE_KEY = "synthetic-server-only-key";
process.env.SUPABASE_STORAGE_BUCKET = "synthetic-bucket";

const wiringPromise = (async () => {
  const { BackupUseCases } = await import("@/src/modules/backup/application/backup-use-cases");
  const { LegacyBackupAdapter } = await import("@/infrastructure/backup/legacy-backup-adapter");
  const { supabaseFileStorage } = await import("@/infrastructure/storage/supabase-storage");
  const backup = new BackupUseCases(new LegacyBackupAdapter());

  mock.module("@/src/composition/server", {
    namedExports: {
      createServerComposition: () => ({
        auth: {
          authenticate: async () => ({
            subject: "synthetic-subject",
            workspaceId: "00000000-0000-0000-0000-000000000010",
          }),
        },
        characters: {},
        jobs: {},
        backup,
        fileStorage: supabaseFileStorage,
      }),
    },
  });

  return import("@/app/api/media/[kind]/route");
})();

test("media route wires the legacy adapter and FileStorage on a successful synthetic download", async () => {
  const originalFetch = globalThis.fetch;
  const requests: string[] = [];
  globalThis.fetch = async (input) => {
    const url = String(input);
    requests.push(url);

    if (url.includes("/rest/v1/characters?slug=eq.")) {
      return Response.json([{ id: "00000000-0000-0000-0000-000000000020" }]);
    }
    if (url.includes("/rest/v1/character_files?character_id=eq.")) {
      return Response.json([{
        id: "00000000-0000-0000-0000-000000000021",
        character_id: "00000000-0000-0000-0000-000000000020",
        kind: "image",
        bucket: "synthetic-bucket",
        storage_path: "characters/synthetic/image.png",
        original_name: "synthetic.png",
        content_type: "image/png",
        size_bytes: 15,
        checksum_sha256: "synthetic-checksum",
        metadata: {},
      }]);
    }
    if (url.includes("/storage/v1/object/")) {
      return new Response("synthetic-media", { status: 200 });
    }
    throw new Error(`Unexpected synthetic request: ${url}`);
  };

  try {
    const mediaRoute = await wiringPromise;
    const response = await mediaRoute.GET(
      new Request("https://example.test/api/media/image", {
        headers: { "x-request-id": "req-media-success" },
      }),
      { params: Promise.resolve({ kind: "image" }) },
    );

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "image/png");
    assert.equal(response.headers.get("content-length"), "15");
    assert.equal(response.headers.get("x-request-id"), "req-media-success");
    assert.equal(await response.text(), "synthetic-media");
    assert.equal(requests.length, 3);
    assert.match(requests[0] ?? "", /\/rest\/v1\/characters\?slug=eq\./);
    assert.match(requests[1] ?? "", /\/rest\/v1\/character_files\?character_id=eq\./);
    assert.match(requests[2] ?? "", /\/storage\/v1\/object\/synthetic-bucket\/characters\/synthetic\/image\.png$/);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalEnvironment.zveri === undefined) delete process.env.ZVERI_ENV;
    else process.env.ZVERI_ENV = originalEnvironment.zveri;
    if (originalEnvironment.supabaseUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalEnvironment.supabaseUrl;
    if (originalEnvironment.serviceRoleKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalEnvironment.serviceRoleKey;
    if (originalEnvironment.storageBucket === undefined) delete process.env.SUPABASE_STORAGE_BUCKET;
    else process.env.SUPABASE_STORAGE_BUCKET = originalEnvironment.storageBucket;
  }
});
