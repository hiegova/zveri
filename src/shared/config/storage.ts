export function assertStableObjectKey(objectKey: string) {
  const value = objectKey.trim();
  if (!value || value.startsWith("http://") || value.startsWith("https://") || value.includes("?")) {
    throw new Error("Storage object key must be a non-empty stable path, not a URL.");
  }
  return value;
}
