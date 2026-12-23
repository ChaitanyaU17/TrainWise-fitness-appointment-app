import { Outlet } from "react-router-dom";
import Navbar from "../Navbar";
import Sidebar from "../Sidebar";
import NetworkStatusGuard from "../NetworkStatusGuard";
import NotificationToast from "../NotificationToast";

const DashboardLayout = () => {
  return (
    <NetworkStatusGuard
      backendUrl={import.meta.env.VITE_BACKEND_URL}
      bgClass="bg-[#F8F9FD]"
    >
      <div className="bg-[#F8F9FD] min-h-screen flex flex-col">
        <Navbar />
        <div className="flex items-stretch flex-1">
          <Sidebar />
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
        <NotificationToast />
      </div>
    </NetworkStatusGuard>
  );
};

export default DashboardLayout;
