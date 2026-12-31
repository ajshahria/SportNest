import { ChevronDown, LogOut, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { toast } from "sonner";
import { useAuth } from "./AuthProvider.jsx";
import { Avatar } from "./Avatar.jsx";
import { Logo } from "./Logo.jsx";
import { ThemeToggle } from "./ThemeToggle.jsx";

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/facilities", label: "All Facilities" },
];
const privateLinks = [
  { to: "/my-bookings", label: "My Bookings" },
  { to: "/add-facility", label: "Add Facility" },
  { to: "/manage-facilities", label: "Manage My Facilities" },
];
// The main bar is full, so this one is only in the account menu.
const accountLinks = [...privateLinks, { to: "/booking-requests", label: "Booking Requests" }];
const navLinks = [...publicLinks, ...privateLinks];

export function Header() {
  // Remounting on navigation closes any open menu.
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ground">
      <HeaderBar key={pathname} />
    </header>
  );
}

function HeaderBar() {
  const { user, isLoading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="shell flex h-16 items-center gap-2">
        <Logo />
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex">
            {navLinks.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className="flex h-16 items-center border-b-3 border-transparent px-2.5 text-[0.95rem] xl:px-3.5 font-medium text-muted hover:text-ink aria-[current=page]:border-flag aria-[current=page]:text-ink"
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2 lg:ml-4">
          <ThemeToggle />
          {user ? (
            <ProfileMenu user={user} />
          ) : (
            <Link to="/login" className={`btn btn-primary px-4 ${isLoading ? "invisible" : ""}`}>
              Login
            </Link>
          )}
          <button
            type="button"
            className="grid size-11 place-items-center rounded lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-line lg:hidden">
          <ul className="shell py-3">
            {navLinks.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className="subheading block py-3 aria-[current=page]:text-flag-text"
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}

function ProfileMenu({ user }) {
  const { logOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!root.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleLogOut() {
    try {
      // Leave first, or a private page would bounce to the login page.
      await navigate("/");
      await logOut();
      toast.success("You're logged out.");
    } catch (error) {
      toast.error(error.message);
    }
  }

  const itemClass =
    "flex w-full items-center gap-2 px-4 py-2.5 text-left font-medium hover:bg-ground";

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="profile-menu"
        aria-label={`Account menu for ${user.name}`}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-1 rounded"
      >
        <Avatar user={user} />
        <ChevronDown
          size={16}
          className={`text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div
          id="profile-menu"
          className="absolute right-0 mt-2 w-64 overflow-hidden rounded border border-line bg-panel shadow-xl shadow-black/10"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
          <ul className="py-1.5">
            {accountLinks.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className={itemClass}>
                  {label}
                </Link>
              </li>
            ))}
            <li className="mt-1.5 border-t border-line pt-1.5">
              <button type="button" onClick={handleLogOut} className={itemClass}>
                <LogOut size={17} /> Logout
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
