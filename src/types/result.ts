/** Discriminated union for operations that can fail in an expected way. */
export type Result<TData, TError = string> =
  { success: true; data: TData } | { success: false; error: TError };
