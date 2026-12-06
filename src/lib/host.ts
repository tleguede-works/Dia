/** Nom d'hôte seul, en minuscules : sans port ni point final (`Demo-Habitat.localhost:3000` → `demo-habitat.localhost`). */
export function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
}
