import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useAuth } from "../components/AuthProvider.jsx";
import { FacilityForm } from "../components/FacilityForm.jsx";
import { useSaveFacility } from "../lib/queries.js";

export default function AddFacility() {
  const { user, isDemo } = useAuth();
  const navigate = useNavigate();
  const saveFacility = useSaveFacility();

  async function handleSave(values) {
    const { name } = await saveFacility.mutateAsync(values);
    toast.success(isDemo ? `${name} is added.` : `${name} is listed. Players can book it now.`);
    navigate("/manage-facilities");
  }

  return (
    <div className="shell max-w-5xl py-12 md:py-16">
      <title>Add a facility | SportNest</title>
      <h1 className="heading">Add a facility</h1>
      <p className="mt-3 mb-8 text-lg text-muted">
        {isDemo
          ? "In a demo account only you can see and book it. You can change everything later."
          : "Players can book it as soon as you save. You can change everything later."}
      </p>
      <FacilityForm ownerEmail={user.email} submitLabel="Add facility" onSave={handleSave} />
    </div>
  );
}
