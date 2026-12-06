import { Skeleton } from "@/components/dia/Skeleton";
import { v } from "@/theme/vars";

/** Chargement du cadre du site : la forme d'un en-tête et d'un corps, sans cercle seul. */
export function SiteSkeleton() {
  return (
    <div aria-busy="true" style={{ padding: v("space-5") }}>
      <Skeleton h={44} />
      <div style={{ height: v("space-6") }} />
      <Skeleton h={240} />
    </div>
  );
}
