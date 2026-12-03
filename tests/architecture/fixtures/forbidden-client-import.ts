// Negative fixture: this fixture documents that server-only modules are not client dependencies.
export const forbiddenClientImport = "import { getServerConfig } from '@/src/shared/config'";
