import { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import PublicLayout from "./components/layout/PublicLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";

const Home = lazy(() => import("./pages/Home"));
const Trainers = lazy(() => import("./pages/Trainers"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Login = lazy(() => import("./pages/Login"));
const Appointment = lazy(() => import("./pages/Appointment"));
const MyProfile = lazy(() => import("./pages/MyProfile"));
const MyAppointments = lazy(() => import("./pages/MyAppointments"));

const LoadingFallback = () => (
  <div className="py-10 flex flex-col gap-3">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="h-10 w-full rounded-lg shimmer-bg" />
    ))}
  </div>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      {
        path: "",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Home />
          </Suspense>
        ),
      },
      {
        path: "trainers",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Trainers />
          </Suspense>
        ),
      },
      {
        path: "trainers/:speciality",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Trainers />
          </Suspense>
        ),
      },
      {
        path: "login",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Login />
          </Suspense>
        ),
      },
      {
        path: "about",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <About />
          </Suspense>
        ),
      },
      {
        path: "contact",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Contact />
          </Suspense>
        ),
      },
      {
        path: "appointment/:trainerId",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Appointment />
          </Suspense>
        ),
      },
      {
        path: "my-profile",
        element: (
          <ProtectedRoute>
            <Suspense fallback={<LoadingFallback />}>
              <MyProfile />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "my-appointments",
        element: (
          <ProtectedRoute>
            <Suspense fallback={<LoadingFallback />}>
              <MyAppointments />
            </Suspense>
          </ProtectedRoute>
        ),
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

const App = () => {
  return <RouterProvider router={router} />;
};

export default App;
