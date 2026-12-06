import { Suspense, type ComponentType, type ReactNode } from "react";
import { PageSkeleton } from "./PageSkeleton";

/**
 * Page du back-office : le contenu lit `params` et des données dynamiques, donc il se rend dans un
 * `<Suspense>` dont le repli a la forme de la page (errors-and-loading-states.md §The Four States).
 */
export function screen<Props extends object>(
  Content: (props: Props) => Promise<ReactNode>,
): ComponentType<Props> {
  return function Screen(props: Props) {
    return (
      <Suspense fallback={<PageSkeleton />}>
        <Content {...props} />
      </Suspense>
    );
  };
}

export type AgencyParams = { params: Promise<{ agence: string }> };
