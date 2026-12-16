import { getSeed } from "@/lib/demo/seed";
import { demoPhotoVariants, hasDemoPhotos } from "@/lib/demo-photos";
import { propertyId } from "@/lib/demo/ids";
import { isHiddenSince, isStaleSince } from "@/lib/freshness";
import { fr } from "@/i18n/fr";
import { scopeOf } from "@/lib/permissions";
import { PROPERTIES } from "@/server/public/fixtures-properties";
import type { Tables } from "@/lib/supabase/types";
import type { Ctx } from "@/modules/platform";
import type { PropertyDetailView, PropertyListItem } from "../types";
import type { CatalogData } from "./contract";

const PAGE_SIZE = 20; // H.10

const rawOf = (p: Tables<"property">) => PROPERTIES.find((x) => propertyId(x) === p.id);

function view(ctx: Ctx, p: Tables<"property">): PropertyListItem {
  const seed = getSeed();
  const catalog = seed.catalog.find((c) => c.types[0]!.agency_id === p.agency_id)!;
  const agent = seed.memberships.find((m) => m.id === p.agent_id);
  const agentProfile = agent && seed.profiles.find((u) => u.user_id === agent.user_id);
  const raw = rawOf(p);
  const today = new Date().toISOString().slice(0, 10);
  const stale = isStaleSince(p.availability_confirmed_at);
  return {
    id: p.id,
    reference: p.reference,
    title: p.title ?? "",
    status: p.status,
    transaction: p.transaction,
    price: p.price,
    period: p.period,
    typeName: catalog.types.find((t) => t.id === p.property_type_id)?.name ?? "",
    neighborhoodName: catalog.neighborhoods.find((n) => n.id === p.neighborhood_id)?.name ?? "",
    agentId: p.agent_id,
    agentName: agentProfile?.full_name ?? null,
    photo: hasDemoPhotos() && raw ? demoPhotoVariants(raw.type, 1).list : null,
    isFeatured: Boolean(p.featured_until && p.featured_until.slice(0, 10) >= today && !stale),
    isStale: stale,
    isHidden: isHiddenSince(p.availability_confirmed_at),
    confirmedAt: p.availability_confirmed_at,
    publishedAt: p.published_at,
  };
}

const mine = (ctx: Ctx) => getSeed().properties.filter((p) => p.agency_id === ctx.agency.id);
// `property.confirm` en « siens » : l'agent ne confirme que les biens dont il est l'agent (G.3).
const confirmable = (ctx: Ctx, p: Tables<"property">) =>
  (p.status === "published" || p.status === "reserved") &&
  (scopeOf(ctx.role, "property.confirm") === "all" || p.agent_id === ctx.memberId);

export const mockCatalog: CatalogData = {
  async listProperties(ctx, filters) {
    const q = filters.q?.trim().toLowerCase();
    const all = mine(ctx)
      .filter((p) => !filters.status || p.status === filters.status)
      .filter(
        (p) =>
          !q || (p.title ?? "").toLowerCase().includes(q) || p.reference.toLowerCase().includes(q),
      )
      .sort(
        (a, b) =>
          Date.parse(b.updated_at) - Date.parse(a.updated_at) ||
          a.reference.localeCompare(b.reference),
      );
    const page = Math.max(filters.page ?? 1, 1);
    return {
      items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((p) => view(ctx, p)),
      total: all.length,
      pageSize: PAGE_SIZE,
    };
  },

  async getProperty(ctx, id) {
    const seed = getSeed();
    const p = mine(ctx).find((x) => x.id === id);
    if (!p) return null;
    const location = seed.privateLocations.find((l) => l.property_id === p.id);
    const scope = scopeOf(ctx.role, "property.exact_address");
    const allowed = scope === "all" || (scope === "own" && p.agent_id === ctx.memberId);
    const raw = rawOf(p);
    const summary = view(ctx, p);
    const photos =
      raw && hasDemoPhotos()
        ? Array.from({ length: raw.photos }, (_, i) => ({
            src: demoPhotoVariants(raw.type, i + 1).detail,
            alt: fr.site.property.altPhoto(
              summary.typeName || "Bien",
              summary.neighborhoodName,
              i + 1,
            ),
          }))
        : [];
    const detail: PropertyDetailView = {
      ...summary,
      description: p.description,
      advanceMonths: p.advance_months,
      depositMonths: p.deposit_months,
      landmark: p.landmark_text,
      featuredUntil: p.featured_until,
      photoCount: photos.length,
      photos,
      exactAddress:
        allowed && location?.address_text
          ? { address: location.address_text, accessNotes: location.access_notes }
          : null,
      features: [],
      typeId: p.property_type_id ?? "",
      neighborhoodId: p.neighborhood_id ?? "",
      featureIds: [],
      stats: { views: 0, inquiries: 0, whatsappClicks: 0 },
    };
    return detail;
  },

  async listPropertiesToConfirm(ctx) {
    return mine(ctx)
      .filter((p) => confirmable(ctx, p) && isStaleSince(p.availability_confirmed_at))
      .map((p) => view(ctx, p));
  },

  async getPropertyPhotos(ctx, ids) {
    const wanted = new Set(ids);
    return Object.fromEntries(
      mine(ctx)
        .filter((p) => wanted.has(p.id))
        .map((p) => [p.id, view(ctx, p).photo]),
    );
  },

  async getCounts(ctx) {
    const list = mine(ctx);
    const byStatus: Partial<Record<Tables<"property">["status"], number>> = {};
    for (const p of list) byStatus[p.status] = (byStatus[p.status] ?? 0) + 1;
    const settings = getSeed().settings.find((s) => s.agency_id === ctx.agency.id)!;
    return {
      total: list.length,
      byStatus,
      toConfirm: list.filter(
        (p) => confirmable(ctx, p) && isStaleSince(p.availability_confirmed_at),
      ).length,
      featured: list.filter((p) => view(ctx, p).isFeatured).length,
      maxFeatured: settings.max_featured,
    };
  },

  async listTypes(ctx) {
    const seed = getSeed();
    return seed.catalog
      .flatMap((c) => c.types)
      .filter((t) => t.agency_id === ctx.agency.id)
      .map((t) => ({
        id: t.id,
        name: t.name,
        icon: t.icon,
        isActive: t.is_active,
        position: t.position,
        propertyCount: seed.properties.filter((p) => p.property_type_id === t.id).length,
      }));
  },

  async listFeatures(ctx) {
    return getSeed()
      .catalog.flatMap((c) => c.features)
      .filter((f) => f.agency_id === ctx.agency.id)
      .map((f) => ({
        id: f.id,
        name: f.name,
        icon: f.icon,
        valueType: f.value_type,
        unit: f.unit,
        category: f.category,
        isFilterable: f.is_filterable,
        isActive: f.is_active,
      }));
  },

  async listNeighborhoods(ctx) {
    const seed = getSeed();
    return seed.catalog
      .flatMap((c) => c.neighborhoods)
      .filter((n) => n.agency_id === ctx.agency.id)
      .map((n) => ({
        id: n.id,
        name: n.name,
        isActive: n.is_active,
        propertyCount: seed.properties.filter((p) => p.neighborhood_id === n.id).length,
      }));
  },
};
