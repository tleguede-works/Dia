import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashIp } from "@/server/ip-hash";

const mocks = vi.hoisted(() => ({
  headers: vi.fn(),
  getAgencyByHost: vi.fn(),
  getProperty: vi.fn(),
  track: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.mock("@/server/public", () => ({
  getAgencyByHost: mocks.getAgencyByHost,
  getProperty: mocks.getProperty,
  publicApi: { track: mocks.track },
}));

process.env.IP_HASH_SALT = "sel-de-test";

const { POST } = await import("./route");

const request = (body: unknown) =>
  new Request("http://demo-habitat.localhost:3000/api/track", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.headers.mockResolvedValue(
    new Headers({ host: "demo-habitat.localhost:3000", "x-forwarded-for": "203.0.113.7" }),
  );
  mocks.getAgencyByHost.mockResolvedValue({ id: "agence-1" });
  mocks.getProperty.mockResolvedValue({ id: "bien-1", reference: "DHA-0002" });
  mocks.track.mockResolvedValue(true);
});

describe("POST /api/track", () => {
  it("compte une vue avec l'IP hachée et répond 204", async () => {
    const response = await POST(request({ reference: "DHA-0002", kind: "view" }));
    expect(response.status).toBe(204);
    expect(mocks.track).toHaveBeenCalledWith(
      "agence-1",
      "bien-1",
      "view",
      hashIp("203.0.113.7", "sel-de-test"),
    );
  });

  it("compte un clic WhatsApp", async () => {
    const response = await POST(request({ reference: "DHA-0002", kind: "whatsapp_click" }));
    expect(response.status).toBe(204);
    expect(mocks.track).toHaveBeenCalledWith(
      "agence-1",
      "bien-1",
      "whatsapp_click",
      hashIp("203.0.113.7", "sel-de-test"),
    );
  });

  it("ignore une demande invalide sans rien compter", async () => {
    const response = await POST(request({ reference: "DHA-0002", kind: "inquiry" }));
    expect(response.status).toBe(204);
    expect(mocks.track).not.toHaveBeenCalled();
  });

  it("ignore un bien ou une agence inconnus", async () => {
    mocks.getProperty.mockResolvedValue(null);
    expect((await POST(request({ reference: "DHA-9999", kind: "view" }))).status).toBe(204);
    mocks.getProperty.mockResolvedValue({ id: "bien-1" });
    mocks.getAgencyByHost.mockResolvedValue(null);
    expect((await POST(request({ reference: "DHA-0002", kind: "view" }))).status).toBe(204);
    expect(mocks.track).not.toHaveBeenCalled();
  });

  it("reste silencieux quand la base échoue ou le corps n'est pas du JSON", async () => {
    mocks.track.mockRejectedValue(new Error("base indisponible"));
    expect((await POST(request({ reference: "DHA-0002", kind: "view" }))).status).toBe(204);
    expect((await POST(request("pas du json"))).status).toBe(204);
  });
});
