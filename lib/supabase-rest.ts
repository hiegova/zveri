import { STORAGE_BUCKET } from "./types";

type SupabaseConfig = {
  url: string;
  key: string;
};

function readSupabaseConfig(): SupabaseConfig {
  const url =
    process.env.SUPABASE_URL ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    process.env.POSTGRES_URL_NON_POOLING;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.SUPABASE_SERVICE_KEY ??
    process.env.NEXT_PRIVATE_SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !url.startsWith("http")) {
    throw new Error(
      "Supabase URL is missing. Set SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL.",
    );
  }

  if (!key) {
    throw new Error(
      "Supabase service role key is missing. Set SUPABASE_SERVICE_ROLE_KEY in Vercel/local env.",
    );
  }

  return { url: url.replace(/\/$/, ""), key };
}

function headers(extra?: HeadersInit) {
  const { key } = readSupabaseConfig();

  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    ...extra,
  };
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text();

  if (!response.ok) {
    throw new Error(text || `${response.status} ${response.statusText}`);
  }

  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export async function restGet<T>(
  table: string,
  query = "",
): Promise<T[]> {
  const { url } = readSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/${table}${query}`, {
    headers: headers(),
    cache: "no-store",
  });

  return parseResponse<T[]>(response);
}

export async function restInsert<T>(
  table: string,
  body: unknown,
): Promise<T[]> {
  const { url } = readSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: headers({
      "Content-Type": "application/json",
      Prefer: "return=representation",
    }),
    body: JSON.stringify(body),
  });

  return parseResponse<T[]>(response);
}

export async function restUpsert<T>(
  table: string,
  body: unknown,
  conflictTarget: string,
): Promise<T[]> {
  const { url } = readSupabaseConfig();
  const response = await fetch(
    `${url}/rest/v1/${table}?on_conflict=${conflictTarget}`,
    {
      method: "POST",
      headers: headers({
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation",
      }),
      body: JSON.stringify(body),
    },
  );

  return parseResponse<T[]>(response);
}

export async function ensureStorageBucket() {
  const { url } = readSupabaseConfig();
  const response = await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers: headers({ "Content-Type": "application/json" }),
    body: JSON.stringify({ id: STORAGE_BUCKET, name: STORAGE_BUCKET, public: false }),
  });

  if (!response.ok) {
    const text = await response.text();
    const isDuplicate =
      response.status === 409 ||
      text.includes('"statusCode":"409"') ||
      text.includes('"error":"Duplicate"');

    if (!isDuplicate) {
      throw new Error(text || "Could not create Supabase Storage bucket.");
    }
  }
}

export async function uploadStorageObject(
  bucket: string,
  path: string,
  file: Blob,
  contentType: string,
) {
  const { url } = readSupabaseConfig();
  const response = await fetch(
    `${url}/storage/v1/object/${bucket}/${encodeURI(path)}`,
    {
      method: "POST",
      headers: headers({
        "Content-Type": contentType || "application/octet-stream",
        "x-upsert": "true",
      }),
      body: file,
    },
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Could not upload ${path}.`);
  }
}

export async function downloadStorageObject(bucket: string, path: string) {
  const { url } = readSupabaseConfig();
  const response = await fetch(
    `${url}/storage/v1/object/${bucket}/${encodeURI(path)}`,
    {
      headers: headers(),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Could not download ${path}.`);
  }

  return response;
}
