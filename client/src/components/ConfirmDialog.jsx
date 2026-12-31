import { useEffect, useRef } from "react";

/**
 * Render it to open it. The native dialog handles focus and the Escape key.
 * With `form`, the id of a form in `children`, the confirm button submits that form.
 */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  cancelLabel,
  busy,
  form,
  onConfirm,
  onClose,
}) {
  const dialog = useRef(null);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(28rem,calc(100vw-2.5rem))] rounded border border-line bg-panel p-6 text-ink shadow-2xl backdrop:bg-black/60"
    >
      <h2 id="confirm-title" className="subheading">
        {title}
      </h2>
      <div className="mt-2 text-muted">{children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" className="btn btn-outline" onClick={() => dialog.current.close()}>
          {cancelLabel}
        </button>
        <button
          type={form ? "submit" : "button"}
          form={form}
          className="btn btn-primary"
          disabled={busy}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
