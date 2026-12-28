import { getDb } from "@/shared/lib/db";
import { handle, ok } from "@/shared/lib/http";

export const GET = handle(async () => {
  await (await getDb()).query("select id from notes limit 1");
  return ok({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
});
