"use client";

import { useEffect, useRef } from "react";
import { BarEvent, BarEventPayloads } from "@/lib/sse/types";
import { parseSseData } from "@/src/utils/sse";

export type SseHandlers = {
  [E in BarEvent]?: (data: BarEventPayloads[E]) => void;
};

/** A `null` path keeps the connection closed. */
export const useSse = (
  path: string | null,
  handlers: SseHandlers,
  onDisconnect?: () => void,
) => {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const onDisconnectRef = useRef(onDisconnect);
  onDisconnectRef.current = onDisconnect;

  useEffect(() => {
    if (!path) return;

    const source = new EventSource(path);

    Object.values(BarEvent).forEach((name) => {
      source.addEventListener(name, (event: MessageEvent<string>) => {
        const handler = handlersRef.current[name] as
          ((data: unknown) => void) | undefined;
        handler?.(parseSseData(event.data));
      });
    });

    source.addEventListener("error", () => onDisconnectRef.current?.());

    return () => source.close();
  }, [path]);
};
