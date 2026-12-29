import { prisma } from "@/db/db";
import { Prisma } from "@prisma/client";
import { Channel, OrderEvent } from "@/lib/realtime/channels";
import { NotifyEvent } from "@/lib/sse/types";

export const notify = <T>({
  operation,
  channels,
  getPayload,
  type,
}: {
  operation: (tx: Prisma.TransactionClient) => Promise<T>;
  channels: readonly Channel[];
  /** Return null to broadcast nothing, e.g. when the operation changed no rows. */
  getPayload: (result: T) => OrderEvent | null;
  type: NotifyEvent;
}): Promise<T> =>
  prisma.$transaction(async (tx) => {
    const result = await operation(tx);
    const data = getPayload(result);

    if (!data) {
      return result;
    }

    const serialized = JSON.stringify({ notifyType: type, data });

    for (const channel of channels) {
      await tx.$executeRaw`SELECT pg_notify(${channel}, ${serialized})`;
    }

    return result;
  });
