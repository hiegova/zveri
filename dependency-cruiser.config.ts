const dependencyCruiserConfig = {
  forbidden: [
    { name: "domain-does-not-import-framework", severity: "error", from: { path: "^src/modules/.*/domain" }, to: { path: "^(?:node_modules/)?(?:next|react|@supabase|pg|drizzle-orm|typeorm)(?:/|$)" } },
    { name: "application-does-not-import-framework", severity: "error", from: { path: "^src/modules/.*/application" }, to: { path: "^(?:node_modules/)?(?:next|react|@supabase|pg|drizzle-orm|typeorm)(?:/|$)" } },
    { name: "shared-does-not-import-app", severity: "error", from: { path: "^src/shared" }, to: { path: "^app" } },
    { name: "no-circular", severity: "error", from: {}, to: { circular: true } },
    {
      name: "no-private-module-imports",
      severity: "error",
      from: { path: "^src/modules/([^/]+)/" },
      to: {
        path: "^src/modules/[^/]+/(?:[^i]|i[^n]|in[^d]|ind[^e]|inde[^x]|index[^.])",
        pathNot: "^src/modules/$1/",
      },
    },
    {
      name: "no-privileged-imports-in-app-entrypoints",
      severity: "error",
      from: { path: "^app/" },
      to: {
        path: "^(?:node_modules/(?:@supabase|pg|drizzle-orm|typeorm)(?:/|$)|lib/(?:backup|supabase-rest)(?:/|\\.|$)|infrastructure(?:/|\\.|$))",
      },
    },
  ],
  options: {
    tsConfig: { fileName: "tsconfig.json" },
    doNotFollow: { path: "^node_modules" },
  },
};

export default dependencyCruiserConfig;
