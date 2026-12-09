import { CHARACTER_SLUG } from "@/lib/types";
import { createServerComposition } from "@/src/composition/server";
import { restoreBackupAction, saveCharacterAction } from "./actions";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function JsonBlock({ value }: { value: unknown }) {
  return <pre>{JSON.stringify(value, null, 2)}</pre>;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; restored?: string }>;
}) {
  const params = await searchParams;
  let bundle;
  let loadError = "";

  try {
    bundle = await createServerComposition().backup.getCharacterBundle();
  } catch (error) {
    bundle = { character: null, files: [], revisions: [], auditEvents: [] };
    loadError = error instanceof Error ? error.message : "Unknown load error";
  }

  const metadataValue = bundle.character
    ? JSON.stringify(bundle.character.metadata, null, 2)
    : JSON.stringify(
        {
          species: "wolf",
          role: "scout",
          tags: ["poc", "single-record"],
        },
        null,
        2,
      );
  const imageFile = bundle.files.find((file) => file.kind === "image");
  const audioFile = bundle.files.find((file) => file.kind === "audio");

  return (
    <main className="min-h-screen bg-[#f6f3ee] text-[#1f2523]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8">
        <header className="flex flex-col gap-3 border-b border-[#d9d3c8] pb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#7b3f35]">
            Next.js + Supabase PoC
          </p>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-4xl font-semibold tracking-normal">
                Character backup and restore
              </h1>
              <p className="mt-2 max-w-2xl text-base leading-7 text-[#52605b]">
                One fixed character, two files in Supabase Storage, DB metadata,
                revisions, audit events, and a single JSON backup package.
              </p>
            </div>
            <a className="button button-primary" href="/api/backup">
              Export backup
            </a>
          </div>
        </header>

        {loadError ? (
          <section className="notice notice-error">
            <strong>Supabase is not ready.</strong>
            <span>{loadError}</span>
          </section>
        ) : null}

        {params.saved ? (
          <section className="notice">Character saved with revision and audit event.</section>
        ) : null}

        {params.restored ? (
          <section className="notice">Backup package restored into DB and Storage.</section>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="panel">
            <div className="section-heading">
              <h2>Save character</h2>
              <span>slug: {CHARACTER_SLUG}</span>
            </div>

            <form action={saveCharacterAction} className="form-grid">
              <label>
                Name
                <input
                  name="name"
                  defaultValue={bundle.character?.name ?? "Mira"}
                  required
                />
              </label>

              <label>
                Summary
                <input
                  name="summary"
                  defaultValue={
                    bundle.character?.summary ??
                    "Field scout used for storage and backup tests."
                  }
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  rows={5}
                  defaultValue={
                    bundle.character?.description ??
                    "A compact test character record with text fields, JSON metadata, one image, and one audio clip."
                  }
                  required
                />
              </label>

              <label>
                Metadata JSON
                <textarea name="metadata" rows={8} defaultValue={metadataValue} />
              </label>

              <div className="upload-grid">
                <label>
                  Image file
                  <input name="image" type="file" accept="image/*" />
                </label>

                <label>
                  Audio file
                  <input name="audio" type="file" accept="audio/*" />
                </label>
              </div>

              <button className="button button-primary" type="submit">
                Save to Supabase
              </button>
            </form>
          </section>

          <aside className="panel">
            <div className="section-heading">
              <h2>Restore backup</h2>
              <span>JSON package</span>
            </div>
            <form action={restoreBackupAction} className="form-grid">
              <label>
                Backup file
                <input name="backup" type="file" accept="application/json,.json" required />
              </label>
              <button className="button" type="submit">
                Restore package
              </button>
            </form>

            <div className="stats">
              <div>
                <strong>{bundle.files.length}</strong>
                <span>files</span>
              </div>
              <div>
                <strong>{bundle.revisions.length}</strong>
                <span>revisions</span>
              </div>
              <div>
                <strong>{bundle.auditEvents.length}</strong>
                <span>audit events</span>
              </div>
            </div>
          </aside>
        </div>

        <section className="panel">
          <div className="section-heading">
            <h2>Current DB snapshot</h2>
            <span>read from Supabase Postgres</span>
          </div>
          <div className="snapshot-grid">
            <div>
              <h3>Character</h3>
              <JsonBlock value={bundle.character} />
            </div>
            <div>
              <h3>Files</h3>
              <JsonBlock value={bundle.files} />
            </div>
            <div>
              <h3>Latest revisions</h3>
              <JsonBlock value={bundle.revisions.slice(0, 3)} />
            </div>
            <div>
              <h3>Audit log</h3>
              <JsonBlock value={bundle.auditEvents} />
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <h2>Media preview</h2>
            <span>served from the private Storage bucket</span>
          </div>
          {imageFile || audioFile ? (
            <div className="media-grid">
              {imageFile ? (
                <div>
                  <h3>Image</h3>
                  <img
                    className="media-image"
                    src="/api/media/image"
                    alt={bundle.character?.name ?? "Character image"}
                  />
                  <p className="media-caption">{imageFile.original_name}</p>
                </div>
              ) : null}
              {audioFile ? (
                <div>
                  <h3>Audio</h3>
                  <audio controls preload="metadata" src="/api/media/audio">
                    Your browser does not support audio playback.
                  </audio>
                  <p className="media-caption">{audioFile.original_name}</p>
                </div>
              ) : null}
            </div>
          ) : (
            <p className="empty-state">
              Save an image or audio file to verify private Storage delivery.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
