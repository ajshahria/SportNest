import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout.jsx";
import { PrivateRoute } from "./components/PrivateRoute.jsx";
import { Spinner } from "./components/Spinner.jsx";
import { Home } from "./pages/home/Home.jsx";
import { NotFound } from "./pages/NotFound.jsx";
import { RouteError } from "./pages/RouteError.jsx";

// Every page but Home loads on demand.
const page = (load) => async () => ({ Component: (await load()).default });

export const router = createBrowserRouter([
  {
    Component: Layout,
    ErrorBoundary: RouteError,
    HydrateFallback: Spinner,
    children: [
      { index: true, Component: Home },
      { path: "facilities", lazy: page(() => import("./pages/Facilities.jsx")) },
      { path: "login", lazy: page(() => import("./pages/Login.jsx")) },
      { path: "register", lazy: page(() => import("./pages/Register.jsx")) },
      { path: "privacy", lazy: page(() => import("./pages/Privacy.jsx")) },
      {
        Component: PrivateRoute,
        children: [
          { path: "facility/:id", lazy: page(() => import("./pages/FacilityDetails.jsx")) },
          { path: "my-bookings", lazy: page(() => import("./pages/MyBookings.jsx")) },
          { path: "add-facility", lazy: page(() => import("./pages/AddFacility.jsx")) },
          { path: "manage-facilities", lazy: page(() => import("./pages/ManageFacilities.jsx")) },
          { path: "booking-requests", lazy: page(() => import("./pages/BookingRequests.jsx")) },
          {
            path: "manage-facilities/:id/edit",
            lazy: page(() => import("./pages/EditFacility.jsx")),
          },
        ],
      },
      { path: "*", Component: NotFound },
    ],
  },
]);
