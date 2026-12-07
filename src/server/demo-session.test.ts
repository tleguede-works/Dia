import { beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => new Map<string, string>());

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = store.get(name);
      return value === undefined ? undefined : { name, value };
    },
    set: (name: string, value: string) => {
      store.set(name, value);
    },
    delete: (name: string) => {
      store.delete(name);
    },
  }),
}));

const { DEMO_ROLE_COOKIE, readDemoRole, writeDemoRole } = await import("./demo-session");

beforeEach(() => store.clear());

describe("readDemoRole", () => {
  it("renvoie null sans cookie", async () => {
    expect(await readDemoRole()).toBeNull();
  });

  it("lit un rôle connu", async () => {
    store.set(DEMO_ROLE_COOKIE, "secretary");
    expect(await readDemoRole()).toBe("secretary");
  });

  it("refuse une valeur inconnue", async () => {
    store.set(DEMO_ROLE_COOKIE, "admin");
    expect(await readDemoRole()).toBeNull();
  });
});

describe("writeDemoRole", () => {
  it("écrit puis efface le rôle de démonstration", async () => {
    await writeDemoRole("agent");
    expect(await readDemoRole()).toBe("agent");
    await writeDemoRole(null);
    expect(await readDemoRole()).toBeNull();
  });
});
