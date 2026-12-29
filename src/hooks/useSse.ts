"use client";

import { useEffect, useRef } from "react";
import { BarEvent, BarEventPayloads } from "@/lib/sse/types";
import { parseSseData } from "@/src/utils/sse";

export type SseHandlers = {
  [E in BarEvent]?: (data: BarEventPayloads[E]) => void;
};

export const useSse = (path: string, handlers: SseHandlers) => {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const source = new EventSource(path);

    Object.values(BarEvent).forEach((name) => {
      source.addEventListener(name, (event: MessageEvent<string>) => {
        const handler = handlersRef.current[name] as
          ((data: unknown) => void) | undefined;
        handler?.(parseSseData(event.data));
      });
    });

    return () => source.close();
  }, [path]);
};
