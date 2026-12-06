import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

// data-and-state.md §Definition of Done 2 : `mock.ts` et `supabase.ts` exportent les mêmes fonctions.
describe("sources de données des modules", () => {
  it.each([
    [
      "platform",
      () => Promise.all([import("./platform/data/mock"), import("./platform/data/supabase")]),
      "mockPlatform",
      "supabasePlatform",
    ],
    [
      "catalog",
      () => Promise.all([import("./catalog/data/mock"), import("./catalog/data/supabase")]),
      "mockCatalog",
      "supabaseCatalog",
    ],
    [
      "crm",
      () => Promise.all([import("./crm/data/mock"), import("./crm/data/supabase")]),
      "mockCrm",
      "supabaseCrm",
    ],
    [
      "notifications",
      () =>
        Promise.all([import("./notifications/data/mock"), import("./notifications/data/supabase")]),
      "mockNotifications",
      "supabaseNotifications",
    ],
  ] as const)(
    "le module %s a les mêmes fonctions en mock et en supabase",
    async (_name, load, mockKey, supabaseKey) => {
      const [mock, supabase] = (await load()) as unknown as [
        Record<string, object>,
        Record<string, object>,
      ];
      expect(Object.keys(supabase[supabaseKey]!).sort()).toEqual(
        Object.keys(mock[mockKey]!).sort(),
      );
    },
  );
});
