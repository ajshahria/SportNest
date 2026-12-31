import { Link } from "react-router";
import { FacilityGrid } from "../../components/FacilityCard.jsx";
import { LoadError } from "../../components/Message.jsx";
import { Spinner } from "../../components/Spinner.jsx";
import { useFeaturedFacilities } from "../../lib/queries.js";

export function Featured() {
  const { data, isPending, error, refetch } = useFeaturedFacilities();
  return (
    <section className="shell pt-20 md:pt-28">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-xl">
          <h2 className="heading">Featured facilities</h2>
          <p className="mt-3 text-lg text-muted">A few good places to start.</p>
        </div>
        <Link to="/facilities" className="btn btn-outline">
          See all facilities
        </Link>
      </div>
      {isPending ? (
        <Spinner label="Loading facilities" />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <FacilityGrid facilities={data} />
      )}
    </section>
  );
}
