import { Status } from "@/lib/kimai/status";

export const status = $state<{ value: Status }>({ value: Status.READY });
export const statusMultiple = $state<{ value: Record<string, Status> }>({ value: {} });
