const dependencyCruiserConfig = {
  forbidden: [
    { name: "domain-does-not-import-framework", severity: "error", from: { path: "^src/modules/.*/domain" }, to: { path: "^(next|react|@supabase|pg|drizzle-orm|typeorm)" } },
    { name: "application-does-not-import-framework", severity: "error", from: { path: "^src/modules/.*/application" }, to: { path: "^(next|react|@supabase|pg|drizzle-orm|typeorm)" } },
    { name: "shared-does-not-import-app", severity: "error", from: { path: "^src/shared" }, to: { path: "^app" } },
  ],
};

export default dependencyCruiserConfig;
