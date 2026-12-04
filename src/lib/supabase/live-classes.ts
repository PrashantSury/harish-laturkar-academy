import "server-only";

import { cache } from "react";
import { isExamCategory } from "@/data/academy-resources";
import type { PublicBatch } from "@/data/live-classes";
import { createPublicClient } from "./server";

export const getActiveLiveBatches = cache(async (): Promise<PublicBatch[] | null> => {
  const client = createPublicClient();
  if (!client) return null;

  const { data, error } = await client.rpc("list_active_live_batches");
  if (error || !Array.isArray(data)) {
    if (error) console.error("Active live batches unavailable:", error.code);
    return null;
  }
  return data.filter((batch) => isExamCategory(batch.target_exam));
});