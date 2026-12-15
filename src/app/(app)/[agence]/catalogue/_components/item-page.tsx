import type { ReactNode } from "react";
import { PageHeader, type BreadcrumbItem } from "@/components/dia/PageHeader";
import { Stack } from "../../_components/layout";

export type CatalogItemPageProps = {
  title: string;
  description?: string;
  breadcrumb?: readonly BreadcrumbItem[];
  actions?: ReactNode;
  children: ReactNode;
};

/** Cadre commun des écrans du catalogue : en-tête puis contenu. */
export function CatalogItemPage({
  title,
  description,
  breadcrumb,
  actions,
  children,
}: CatalogItemPageProps) {
  return (
    <Stack>
      <PageHeader
        title={title}
        description={description}
        breadcrumb={breadcrumb}
        actions={actions}
      />
      {children}
    </Stack>
  );
}
