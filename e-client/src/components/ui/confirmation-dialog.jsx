"use client";

import { useEffect, useId, useRef } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ConfirmationDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  confirmVariant = "destructive",
  isPending = false,
  onConfirm,
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none border-0 bg-transparent p-4 backdrop:bg-black/50"
      onCancel={(event) => {
        if (isPending) event.preventDefault();
      }}
      onClose={() => {
        if (open && !isPending) onOpenChange(false);
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current && !isPending) {
          onOpenChange(false);
        }
      }}
    >
      <div className="absolute left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl">
        <h2 id={titleId} className="text-lg font-semibold text-zinc-950">
          {title}
        </h2>
        <p id={descriptionId} className="mt-2 text-sm leading-6 text-zinc-600">
          {description}
        </p>
        {children}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            className={buttonVariants({ variant: "outline" })}
            disabled={isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </button>
          <Button
            type="button"
            variant={confirmVariant}
            disabled={isPending}
            onClick={onConfirm}
          >
            {isPending ? "Please wait…" : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
