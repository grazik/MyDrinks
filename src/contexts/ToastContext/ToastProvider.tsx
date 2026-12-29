"use client";

import { ReactNode, useMemo } from "react";
import { Toast } from "@/src/components/atoms/Toast/Toast";
import { toastContext } from "@/src/contexts/ToastContext/toastContext";
import { useToast } from "@/src/hooks/useToast";

type ToastProviderProps = {
  children: ReactNode;
};

/** For toasts that must outlive the component raising them, e.g. an order card's actions, which unmount when a live update changes the order. */
export const ToastProvider = ({ children }: ToastProviderProps) => {
  const { toastProps, showToast } = useToast();
  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <toastContext.Provider value={value}>
      <Toast {...toastProps} />
      {children}
    </toastContext.Provider>
  );
};
