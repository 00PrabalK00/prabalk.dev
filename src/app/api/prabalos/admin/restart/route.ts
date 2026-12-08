import { ok, requireAdmin } from "@/lib/prabalos/admin";
import { requestRestart } from "@/lib/prabalos/store";

/**
 * Asks the device to reboot at its next poll (firmware 1.4.1 and later).
 *
 * The device has no inbound connection, so this only raises a flag that the
 * next sync collects. Queued presses live in NVS and survive the reboot.
 */

export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  const gate = await requireAdmin(req);
  if (!gate.ok) return gate.response;

  await requestRestart();
  return ok({ ok: true });
}
