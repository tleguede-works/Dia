/** Source `supabase` pas encore branchée (E7) : les écrans passent par `mock` jusque-là (ADR-21). */
export function notWired(name: string): never {
  throw new Error(`${name} : la source supabase n'est pas branchée (E7)`);
}
