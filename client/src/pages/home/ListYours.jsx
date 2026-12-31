import { Link } from "react-router";

export function ListYours() {
  return (
    <section className="shell pt-20 md:pt-28">
      <div className="flex flex-wrap items-center justify-between gap-8 rounded bg-[#15211b] px-6 py-12 text-white dark:bg-panel md:px-14 md:py-16">
        <div className="max-w-xl">
          <h2 className="heading">Run a facility? Fill its empty hours.</h2>
          <p className="mt-3 text-lg text-white/80">
            Add your court with a photo, a price and the hours you're open. Players can book it as
            soon as you save, and you accept or decline each booking.
          </p>
        </div>
        <Link to="/add-facility" className="btn btn-primary">
          Add your facility
        </Link>
      </div>
    </section>
  );
}
