import { DomainError } from "@/src/shared/errors/domain-error";

const allowedSorts = new Set(["createdAt", "updatedAt", "name"]);
const allowedFilters = new Set(["status", "slug"]);

export function parseCatalogQuery(sort: string | null, filter: string | null) {
  if (sort && !allowedSorts.has(sort)) throw new DomainError("validation_failed", "Unsupported sort field.");
  if (filter && !allowedFilters.has(filter)) throw new DomainError("validation_failed", "Unsupported filter field.");
  return { sort: sort ?? "createdAt", filter: filter ?? undefined };
}
