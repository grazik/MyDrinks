import { createContext } from "react";

/** Live sold-out drink ids, or null until the live feed has reported them. */
export const soldOutContext = createContext<ReadonlySet<string> | null>(null);
