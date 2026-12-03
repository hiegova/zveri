import type { RegistrationPolicy } from "@/src/shared/config/contracts";

export type RegistrationPolicyPort = { getPolicy(): RegistrationPolicy };
