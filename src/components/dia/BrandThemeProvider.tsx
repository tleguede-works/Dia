import type { ReactNode } from "react";
import { brandCss, brandScopeClass, resolveBrand } from "@/theme/brand";

export type BrandThemeProviderProps = {
  /** Couleur principale de l'agence (`agency.primary_color`), ou `null` : la marque de DIA reste en place. */
  primaryColor: string | null;
  children: ReactNode;
};

/**
 * Applique la couleur d'une agence au sous-arbre : `brand`, `brand-hover`, `brand-tint`, `on-brand` et
 * `focus`, dans les deux thèmes. `terre`, `ochre` et les statuts appartiennent à DIA. Une couleur absente
 * ou illisible est ignorée (elle est refusée à la saisie, B-53) : le site reste lisible.
 */
export function BrandThemeProvider({ primaryColor, children }: BrandThemeProviderProps) {
  const result = primaryColor ? resolveBrand(primaryColor) : null;
  if (!primaryColor || !result?.ok) return <>{children}</>;
  const scope = brandScopeClass(primaryColor);
  return (
    <div className={scope} style={{ display: "contents" }}>
      {/* Le CSS vient d'une couleur #RRGGBB validée : aucune saisie libre n'y entre. */}
      <style dangerouslySetInnerHTML={{ __html: brandCss(scope, result) }} />
      {children}
    </div>
  );
}
