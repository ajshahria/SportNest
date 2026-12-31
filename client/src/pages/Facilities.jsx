import { useLocation, useSearchParams } from "react-router";
import { CourtPlan } from "../components/CourtPlan.jsx";
import { FacilityGrid } from "../components/FacilityCard.jsx";
import { LoadError, Message } from "../components/Message.jsx";
import { SearchBox } from "../components/SearchBox.jsx";
import { Spinner } from "../components/Spinner.jsx";
import { useFacilities } from "../lib/queries.js";
import { SPORTS } from "../lib/sports.js";

// The search and filters live in the URL, so results can be shared and survive a reload.
export default function Facilities() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { state } = useLocation();
  const search = searchParams.get("search") ?? "";
  const types = searchParams.get("type")?.split(",").filter(Boolean) ?? [];
  const { data, isPending, isPlaceholderData, error, refetch } = useFacilities({ search, types });

  function setParam(name, value, state) {
    setSearchParams(
      (params) => {
        if (value) params.set(name, value);
        else params.delete(name);
        return params;
      },
      { replace: true, preventScrollReset: true, state },
    );
  }

  const toggleType = (type) =>
    setParam(
      "type",
      (types.includes(type) ? types.filter((t) => t !== type) : [...types, type]).join(","),
    );

  const clearAll = () => setSearchParams({}, { replace: true });

  return (
    <div className="shell py-12 md:py-16">
      <title>All facilities | SportNest</title>
      <h1 className="heading">All facilities</h1>
      <p className="mt-3 text-lg text-muted">Search by name, or pick one or more sports.</p>

      <div className="mt-8 grid gap-4">
        <SearchBox
          value={search}
          isTyped={state?.typed}
          onSearch={(text) => setParam("search", text, { typed: true })}
        />
        <div role="group" aria-label="Filter by sport" className="flex flex-wrap gap-2">
          {SPORTS.map((sport) => {
            const active = types.includes(sport.type);
            return (
              <button
                key={sport.type}
                type="button"
                aria-pressed={active}
                onClick={() => toggleType(sport.type)}
                className={`flex min-h-11 items-center gap-2.5 rounded border px-3 font-semibold transition-colors ${
                  active ? "text-white" : "border-field-line bg-panel hover:border-ink"
                }`}
                style={
                  active
                    ? { backgroundColor: sport.surface, borderColor: sport.surface }
                    : undefined
                }
              >
                <span className="rounded-[2px] p-0.5" style={{ backgroundColor: sport.surface }}>
                  <CourtPlan sport={sport} lineWidth={0.04} className="h-4" />
                </span>
                {sport.type}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10">
        {isPending ? (
          <Spinner label="Loading facilities" />
        ) : error ? (
          <LoadError error={error} onRetry={refetch} />
        ) : data.length === 0 ? (
          <Message
            title="No facilities match"
            action={
              <button type="button" className="btn btn-primary" onClick={clearAll}>
                Show all facilities
              </button>
            }
          >
            Try a shorter name or a different sport.
          </Message>
        ) : (
          <div className={`transition-opacity ${isPlaceholderData ? "opacity-50" : ""}`}>
            <p className="mb-5 text-muted" aria-live="polite">
              {data.length === 1 ? "1 facility" : `${data.length} facilities`}
            </p>
            <FacilityGrid facilities={data} />
          </div>
        )}
      </div>
    </div>
  );
}
