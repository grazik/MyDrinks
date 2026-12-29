import { createContext } from "react";
import type { ShowToast } from "@/src/hooks/useToast";

type ToastContext = {
  showToast: ShowToast;
};

export const toastContext = createContext<ToastContext>({
  showToast: () => {},
});
