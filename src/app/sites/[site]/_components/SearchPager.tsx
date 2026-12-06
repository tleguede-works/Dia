"use client";

import { useRouter } from "next/navigation";
import { Pagination } from "@/components/dia/Pagination";
import { siteRoutes, type SearchQuery } from "@/lib/routes";

export type SearchPagerProps = {
  query: SearchQuery;
  page: number;
  total: number;
  pageSize: number;
};

export function SearchPager({ query, page, total, pageSize }: SearchPagerProps) {
  const router = useRouter();
  if (total <= pageSize) return null;
  return (
    <Pagination
      page={page}
      total={total}
      pageSize={pageSize}
      onChange={(next) => router.push(siteRoutes.search({ ...query, page: next }))}
    />
  );
}
