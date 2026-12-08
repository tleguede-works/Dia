import { z } from "zod";
import { fail, type AppError } from "@/lib/errors";
import { platformData } from "./data";
import type { Ctx } from "./types";

export function fieldErrors(error: z.ZodError): AppError {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
  return { kind: "validation", fields };
}

export async function contextFor(agencySlug: string): Promise<Ctx | null> {
  const session = await platformData.getSession();
  if (!session) return null;
  return platformData.getContext(session, agencySlug);
}

export const forbidden = () => fail({ kind: "forbidden" as const });
