"use client";

import { useState, useTransition } from "react";
import { Cta } from "@/src/components/atoms/Cta/Cta";
import { Spinner } from "@/src/components/atoms/Spinner/Spinner";
import { Toast } from "@/src/components/atoms/Toast/Toast";
import { useToast } from "@/src/hooks/useToast";
import { closeEvent } from "@/src/actions/closeEvent";
import { openEvent } from "@/src/actions/openEvent";

import "./event-status-action.scss";

const VARIANTS = {
  open: {
    action: openEvent,
    label: "Open event",
    confirmation:
      "Guests can start ordering right away. An event can only be opened once.",
    dismissLabel: "Not yet",
    tone: "primary",
  },
  close: {
    action: closeEvent,
    label: "Close event",
    confirmation:
      "Ready drinks are marked as served and all other open orders are cancelled. This can't be undone.",
    dismissLabel: "Keep it open",
    tone: "danger",
  },
} as const;

type EventStatusActionProps = {
  eventId: string;
  eventTitle: string;
  variant: keyof typeof VARIANTS;
  disabled?: boolean;
};

export const EventStatusAction = ({
  eventId,
  eventTitle,
  variant,
  disabled = false,
}: EventStatusActionProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const { toastProps, showToast } = useToast();
  const [isPending, startTransition] = useTransition();

  const { action, label, confirmation, dismissLabel, tone } = VARIANTS[variant];

  const handleConfirm = () => {
    startTransition(async () => {
      const result = await action(eventId);

      if (!result.ok) {
        showToast(result.message);
        setIsConfirming(false);
      }
    });
  };

  return (
    <div className="event-status-action">
      <Toast {...toastProps} />
      {isConfirming ? (
        <>
          <p className="event-status-action__confirmation" role="status">
            {confirmation}
          </p>
          <div className="event-status-action__buttons">
            <Cta
              fill="outline"
              tone="primary"
              disabled={isPending}
              onClick={() => setIsConfirming(false)}
            >
              {dismissLabel}
            </Cta>
            <Cta
              fill="solid"
              tone={tone}
              disabled={isPending || disabled}
              onClick={handleConfirm}
            >
              {isPending && <Spinner />} Confirm
            </Cta>
          </div>
        </>
      ) : (
        <Cta
          fill="outline"
          tone={tone}
          disabled={disabled}
          aria-label={`${label}: ${eventTitle}`}
          onClick={() => setIsConfirming(true)}
        >
          {label}
        </Cta>
      )}
    </div>
  );
};
