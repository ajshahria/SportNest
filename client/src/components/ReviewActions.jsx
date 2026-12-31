import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useDeleteReview, useSaveReview } from "../lib/queries.js";
import { ConfirmDialog } from "./ConfirmDialog.jsx";
import { Field } from "./Field.jsx";
import { StarInput } from "./Stars.jsx";

const MAX_COMMENT = 500;

/** The buttons for reviewing a finished game. `review` is null until there is one. */
export function ReviewActions({ booking, review }) {
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);
  const name = booking.facility_name;

  return (
    <>
      <button
        type="button"
        className="btn btn-outline"
        aria-label={`${review ? "Edit your review of" : "Leave a review for"} ${name}`}
        onClick={() => setOpen("form")}
      >
        {review ? "Edit review" : "Leave a review"}
      </button>
      {review && (
        <button
          type="button"
          className="btn btn-outline"
          aria-label={`Delete your review of ${name}`}
          onClick={() => setOpen("delete")}
        >
          Delete review
        </button>
      )}
      {open === "form" && <ReviewDialog booking={booking} review={review} onClose={close} />}
      {open === "delete" && <DeleteDialog name={name} review={review} onClose={close} />}
    </>
  );
}

function ReviewDialog({ booking, review, onClose }) {
  const formId = useId();
  const saveReview = useSaveReview();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    // Radio buttons hold text, so the rating is a number again only when it is sent.
    defaultValues: { rating: review ? String(review.rating) : "", comment: review?.comment ?? "" },
  });
  const rating = Number(useWatch({ control, name: "rating" }));

  const save = handleSubmit((values) =>
    saveReview.mutate(
      {
        id: review?._id,
        booking_id: booking._id,
        rating: Number(values.rating),
        comment: values.comment,
      },
      {
        onSuccess: () => {
          toast.success(review ? "Your review is updated." : "Thanks, your review is up.");
          onClose();
        },
        // The dialog stays open, so nothing typed is lost. A toast would sit behind it.
        onError: (err) => setError("root", { message: err.message }),
      },
    ),
  );

  return (
    <ConfirmDialog
      title={`How was ${booking.facility_name}?`}
      confirmLabel={saveReview.isPending ? "Saving…" : review ? "Save changes" : "Post review"}
      cancelLabel="Cancel"
      busy={saveReview.isPending}
      form={formId}
      onClose={onClose}
    >
      <form id={formId} onSubmit={save} noValidate className="mt-4 grid gap-5 text-ink">
        <StarInput
          value={rating}
          register={register("rating", { required: "Choose from 1 to 5 stars." })}
          error={errors.rating}
        />
        <Field
          label="Comment (optional)"
          hint={`Shown with your first name. Up to ${MAX_COMMENT} characters.`}
        >
          {(props) => (
            <textarea rows={4} maxLength={MAX_COMMENT} {...props} {...register("comment")} />
          )}
        </Field>
        {errors.root && (
          <p role="alert" className="font-medium text-flag-text">
            {errors.root.message}
          </p>
        )}
      </form>
    </ConfirmDialog>
  );
}

function DeleteDialog({ name, review, onClose }) {
  const deleteReview = useDeleteReview();

  function handleDelete() {
    deleteReview.mutate(review._id, {
      onSuccess: () => toast.success("Your review is deleted."),
      onError: (err) => toast.error(err.message),
      onSettled: onClose,
    });
  }

  return (
    <ConfirmDialog
      title="Delete your review?"
      confirmLabel={deleteReview.isPending ? "Deleting…" : "Delete review"}
      cancelLabel="Keep it"
      busy={deleteReview.isPending}
      onConfirm={handleDelete}
      onClose={onClose}
    >
      Your stars and comment for {name} will be gone. You can write a new review later.
    </ConfirmDialog>
  );
}
