import { Skeleton } from "@/components/dia/Skeleton";
import { v } from "@/theme/vars";
import { CardGrid } from "./layout";

/** Chargement de P-02 : la forme de six cartes (photo 4:3, titre, prix), pas un cercle seul. */
export function ResultsSkeleton() {
  return (
    <CardGrid aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} style={{ display: "grid", gap: v("space-3") }}>
          <Skeleton h={180} />
          <Skeleton h={20} w="70%" />
          <Skeleton h={16} w="40%" />
        </div>
      ))}
    </CardGrid>
  );
}
