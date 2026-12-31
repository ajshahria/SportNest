import { Outlet, ScrollRestoration, useNavigation } from "react-router";
import { Toaster } from "sonner";
import { DemoBanner } from "./DemoBanner.jsx";
import { Footer } from "./Footer.jsx";
import { Header } from "./Header.jsx";

export function Layout() {
  const isNavigating = useNavigation().state !== "idle";
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="btn btn-primary fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header />
      <DemoBanner />
      <main id="main" tabIndex={-1} aria-busy={isNavigating} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
      {/* Every first load has the key "default", so tell those apart by address. */}
      <ScrollRestoration
        getKey={({ key, pathname, search }) => (key === "default" ? pathname + search : key)}
      />
      <Toaster
        position="top-center"
        offset={76}
        mobileOffset={76}
        toastOptions={{
          className:
            "!rounded !border-line !bg-panel !font-sans !text-[0.95rem] !text-ink !shadow-xl",
        }}
      />
    </div>
  );
}
