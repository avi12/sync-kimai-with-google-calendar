export * from "./google";
export * from "./kimai";
export * from "./settings";
export * from "./auth";

export type AsSearchParams<T> = {
  [K in keyof T]?: string;
};

export type ApiResponse<T> = Promise<{ success: true; payload: T } | { success: false; error: string }>;
