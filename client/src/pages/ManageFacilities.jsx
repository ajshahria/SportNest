import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { FacilityImage } from "../components/FacilityImage.jsx";
import { LoadError, Message } from "../components/Message.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { SportTag } from "../components/SportTag.jsx";
import { formatPrice, plural } from "../lib/format.js";
import { useDeleteFacility, useMyFacilities } from "../lib/queries.js";

export default function ManageFacilities() {
  const { data, isPending, error, refetch } = useMyFacilities();
  const [deleting, setDeleting] = useState(null);
  const deleteFacility = useDeleteFacility();

  function handleDelete() {
    deleteFacility.mutate(deleting._id, {
      onSuccess: () => toast.success(`${deleting.name} is deleted.`),
      onError: (err) => toast.error(err.message),
      onSettled: () => setDeleting(null),
    });
  }

  return (
    <div className="shell py-12 md:py-16">
      <title>Manage my facilities | SportNest</title>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="heading">Manage my facilities</h1>
          <p className="mt-3 text-lg text-muted">
            Update details and hours, or take a listing down.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/booking-requests" className="btn btn-outline">
            Booking requests
          </Link>
          <Link to="/add-facility" className="btn btn-primary">
            Add facility
          </Link>
        </div>
      </div>

      {isPending ? (
        <Spinner label="Loading your facilities" />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : data.length === 0 ? (
        <Message
          title="You haven't listed a facility yet"
          action={
            <Link to="/add-facility" className="btn btn-primary">
              Add your first facility
            </Link>
          }
        >
          Add one with a photo, a price and the hours you're open.
        </Message>
      ) : (
        <ul className="grid gap-4">
          {data.map((facility) => (
            <li
              key={facility._id}
              className="grid items-center gap-5 rounded border border-line bg-panel p-4 sm:grid-cols-[10rem_1fr] lg:grid-cols-[10rem_1fr_auto]"
            >
              <FacilityImage
                src={facility.image}
                type={facility.facility_type}
                className="aspect-3/2 w-full rounded"
              />
              <div className="min-w-0">
                <SportTag type={facility.facility_type} />
                <h2 className="subheading mt-2 truncate">
                  <Link to={`/facility/${facility._id}`} className="hover:underline">
                    {facility.name}
                  </Link>
                </h2>
                <p className="mt-1 text-muted">
                  {formatPrice(facility.price_per_hour)} / hour,{" "}
                  {plural(facility.available_slots.length, "slot")} a day,{" "}
                  {plural(facility.booking_count, "booking")}
                </p>
              </div>
              <div className="flex gap-3 sm:col-start-2 lg:col-start-3">
                <Link
                  to={`/manage-facilities/${facility._id}/edit`}
                  className="btn btn-outline"
                  aria-label={`Update ${facility.name}`}
                >
                  <Pencil size={17} aria-hidden="true" /> Update
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  aria-label={`Delete ${facility.name}`}
                  onClick={() => setDeleting(facility)}
                >
                  <Trash2 size={17} aria-hidden="true" /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          confirmLabel={deleteFacility.isPending ? "Deleting…" : "Delete facility"}
          cancelLabel="Keep it"
          busy={deleteFacility.isPending}
          onConfirm={handleDelete}
          onClose={() => setDeleting(null)}
        >
          This can't be undone. Any upcoming bookings will be cancelled, and its reviews deleted.
        </ConfirmDialog>
      )}
    </div>
  );
}
