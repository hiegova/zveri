import { parseServerConfig } from "@/src/shared/config/schema";
import { DomainError } from "@/src/shared/errors/domain-error";

type SupabaseConfig = {
  url: string;
  key: string;
};

function readSupabaseConfig(): SupabaseConfig {
  const config = parseServerConfig(process.env);
  return { url: config.supabaseUrl.toString().replace(/\/$/, ""), key: config.serviceRoleKey };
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
    throw new DomainError("dependency_unavailable", "The data service did not complete the request.", {
      cause: new Error(`${response.status} ${response.statusText}: ${text.slice(0, 512)}`),
    });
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

export async function restPatch<T>(table: string, query: string, body: unknown): Promise<T[]> {
  const { url } = readSupabaseConfig();
  const response = await fetch(`${url}/rest/v1/${table}${query}`, {
    method: "PATCH",
    headers: headers({ "Content-Type": "application/json", Prefer: "return=representation" }),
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
  const config = parseServerConfig(process.env);
  const url = config.supabaseUrl.toString().replace(/\/$/, "");
  const response = await fetch(`${url}/storage/v1/bucket/${encodeURIComponent(config.storageBucket)}`, {
    headers: headers(),
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new DomainError("dependency_unavailable", "Protected Storage bucket could not be verified.", { cause: new Error(`${response.status}: ${text.slice(0, 512)}`) });
  }

  const bucket = (await response.json()) as { id?: string; name?: string; public?: boolean };
  if (bucket.public !== false || (bucket.id && bucket.id !== config.storageBucket)) {
    throw new DomainError("configuration_invalid", "Protected Storage bucket must be private and match the configured identity.");
  }
  return config.storageBucket;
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
    throw new DomainError("dependency_unavailable", "Storage upload did not complete.", { cause: new Error(`${path}: ${text.slice(0, 512)}`) });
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
    throw new DomainError("dependency_unavailable", "Storage download did not complete.", { cause: new Error(`${path}: ${text.slice(0, 512)}`) });
  }

  return response;
}
