import { Link } from "react-router";

const ISSUES_URL = "https://github.com/ajshahria/SportNest/issues";

function Section({ title, children }) {
  return (
    <section className="mt-10">
      <h2 className="subheading">{title}</h2>
      <div className="mt-3 grid gap-3 text-muted">{children}</div>
    </section>
  );
}

const list = "grid list-disc gap-2 pl-5";
const link = "font-semibold text-flag-text underline";

export default function Privacy() {
  return (
    <article className="shell py-12 md:py-16">
      <title>Privacy policy | SportNest</title>
      <div className="max-w-2xl">
        <h1 className="heading">Privacy policy</h1>
        <p className="mt-3 text-lg text-muted">
          What SportNest keeps about you, why, and who else handles it.
        </p>
        <p className="mt-2 text-sm text-muted">Last updated 31 December 2026</p>

        <Section title="What we store">
          <ul className={list}>
            <li>
              <strong className="text-ink">Your account:</strong> your name, your email address and,
              if you add one, a link to your photo. If you register with a password, we store only a
              scrambled (hashed) version of it.
            </li>
            <li>
              <strong className="text-ink">Your logins:</strong> when you logged in, your IP address
              and your browser type.
            </li>
            <li>
              <strong className="text-ink">Your bookings:</strong> the facility, date, hours, price
              and status. The facility's owner can see these, along with your name and email
              address.
            </li>
            <li>
              <strong className="text-ink">Facilities you list:</strong> the details and photo you
              enter. Anyone can see these on the site. People who are logged in can also see your
              email address on the facility's page, so they can contact you.
            </li>
            <li>
              <strong className="text-ink">Your reviews:</strong> your star rating, your comment and
              when you wrote it. People who are logged in can see these on the facility's page, next
              to your first name only. We never show your email address with a review. Anyone can
              see a facility's average rating and how many reviews it has.
            </li>
          </ul>
        </Section>

        <Section title="If you continue with Google">
          <p>
            Google gives us your name, email address, profile photo and Google account ID, along
            with the login tokens it issues. We use them only to log you in and to show your name
            and photo in your account. We can't see your Google password, and we don't ask for
            access to your Gmail, Drive or contacts.
          </p>
        </Section>

        <Section title="If you try the demo">
          <p>
            The demo makes an account with a made-up name and email address, filled with sample
            facilities and bookings. We store what you add to it, along with your IP address and
            browser type, as for any login. Other visitors can't see it, and all of it is deleted
            automatically 24 hours after you start.
          </p>
          <p>
            To stop misuse, we also count how many demos start from each IP address. That count is
            deleted within about an hour.
          </p>
        </Section>

        <Section title="How we use it">
          <p>
            We use your details to log you in, hold your bookings and let you manage the facilities
            you list. We don't sell them, show ads or use tracking tools.
          </p>
        </Section>

        <Section title="Cookies">
          <p>
            We set cookies that keep you logged in, and logging out removes them. Your browser also
            remembers whether you chose the light or dark theme.
          </p>
        </Section>

        <Section title="Services that handle data for us">
          <ul className={list}>
            <li>MongoDB Atlas stores the database.</li>
            <li>Vercel runs the website and may log visits, including IP addresses.</li>
            <li>Google handles Google login, if you use it.</li>
            <li>
              imgbb hosts the facility photos you upload. Anyone with a photo's link can open it.
            </li>
            <li>
              Some photos load from other websites, such as Unsplash, which can see your IP address.
            </li>
          </ul>
        </Section>

        <Section title="Seeing or deleting your data">
          <p>
            Your bookings are in{" "}
            <Link to="/my-bookings" className={link}>
              My Bookings
            </Link>{" "}
            and your facilities in{" "}
            <Link to="/manage-facilities" className={link}>
              Manage My Facilities
            </Link>
            . You can cancel an upcoming booking, edit or delete a facility, and edit or delete a
            review next to its booking. If a facility is deleted, its reviews go too. We keep your
            account and booking history until you ask us to delete them.
          </p>
          <p>
            To ask for that, or to ask a question,{" "}
            <a href={ISSUES_URL} target="_blank" rel="noreferrer" className={link}>
              open an issue on GitHub
            </a>
            . Issues are public, so leave out your email address and other personal details. We'll
            reply there and arrange a private way to confirm your account.
          </p>
        </Section>
      </div>
    </article>
  );
}
