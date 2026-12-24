import { lazy, Suspense, useContext } from "react";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { AdminContext } from "./context/AdminContext";
import { TrainerContext } from "./context/TrainerContext";
import PublicLayout from "./components/layout/PublicLayout";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProtectedRoute from "./components/layout/ProtectedRoute";

const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Admin/Dashboard"));
const AllAppointments = lazy(() => import("./pages/Admin/AllApointments"));
const AddTrainer = lazy(() => import("./pages/Admin/AddTrainer"));
const TrainersList = lazy(() => import("./pages/Admin/TrainersList"));
const TrainerDashboard = lazy(() => import("./pages/Trainer/TrainerDashboard"));
const TrainerAppointments = lazy(() => import("./pages/Trainer/TrainerAppointments"));
const TrainerProfile = lazy(() => import("./pages/Trainer/TrainerProfile"));

const LoadingFallback = () => (
  <div className="w-full p-6 flex flex-col gap-3">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="h-10 w-full rounded-lg shimmer-bg" />
    ))}
  </div>
);

const HomeRedirect = () => {
  const { aToken } = useContext(AdminContext);
  const { dToken } = useContext(TrainerContext);

  if (aToken) return <Navigate to="/admin-dashboard" replace />;
  if (dToken) return <Navigate to="/trainer-dashboard" replace />;
  return <Navigate to="/login" replace />;
};

const LoginRoute = () => {
  const { aToken } = useContext(AdminContext);
  const { dToken } = useContext(TrainerContext);

  if (aToken) return <Navigate to="/admin-dashboard" replace />;
  if (dToken) return <Navigate to="/trainer-dashboard" replace />;
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Login />
    </Suspense>
  );
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      { path: "", element: <HomeRedirect /> },
      { path: "login", element: <LoginRoute /> },
    ],
  },
  {
    element: (
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/admin-dashboard",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <Dashboard />
          </Suspense>
        ),
      },
      {
        path: "/all-appointments",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <AllAppointments />
          </Suspense>
        ),
      },
      {
        path: "/add-trainer",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <AddTrainer />
          </Suspense>
        ),
      },
      {
        path: "/trainer-list",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <TrainersList />
          </Suspense>
        ),
      },
    ],
  },
  {
    element: (
      <ProtectedRoute allowedRoles={["trainer"]}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/trainer-dashboard",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <TrainerDashboard />
          </Suspense>
        ),
      },
      {
        path: "/trainer-appointments",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <TrainerAppointments />
          </Suspense>
        ),
      },
      {
        path: "/trainer-profile",
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <TrainerProfile />
          </Suspense>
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
