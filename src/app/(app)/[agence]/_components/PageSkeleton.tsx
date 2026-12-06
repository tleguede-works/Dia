import { Skeleton } from "@/components/dia/Skeleton";
import { v } from "@/theme/vars";

/** Chargement d'une page du back-office : titre, puis lignes de liste ; jamais un cercle seul. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" style={{ display: "grid", gap: v("space-4") }}>
      <Skeleton h={36} w="40%" />
      <Skeleton h={20} w="60%" />
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} h={64} />
      ))}
    </div>
  );
}
