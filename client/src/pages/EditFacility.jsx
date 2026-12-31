import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { useAuth } from "../components/AuthProvider.jsx";
import { FacilityForm } from "../components/FacilityForm.jsx";
import { LoadError, Message } from "../components/Message.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { useFacility, useSaveFacility } from "../lib/queries.js";

export default function EditFacility() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: facility, isPending, error, refetch } = useFacility(id);
  const saveFacility = useSaveFacility(id);

  async function handleSave(values) {
    const { name } = await saveFacility.mutateAsync(values);
    toast.success(`${name} is updated.`);
    navigate("/manage-facilities");
  }

  if (isPending) return <Spinner label="Loading facility" />;

  return (
    <div className="shell max-w-5xl py-12 md:py-16">
      <title>Edit facility | SportNest</title>
      {error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : facility.owner_email !== user.email ? (
        <Message
          title="You can't edit this facility"
          action={
            <Link to="/manage-facilities" className="btn btn-primary">
              Go to my facilities
            </Link>
          }
        >
          Only its owner can change it.
        </Message>
      ) : (
        <>
          <h1 className="heading mb-8 wrap-anywhere">Edit {facility.name}</h1>
          <FacilityForm
            facility={facility}
            ownerEmail={facility.owner_email}
            submitLabel="Save changes"
            onSave={handleSave}
          />
        </>
      )}
    </div>
  );
}
