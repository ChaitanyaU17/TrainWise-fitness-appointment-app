import { Outlet } from "react-router-dom";
import NetworkStatusGuard from "../NetworkStatusGuard";
import NotificationToast from "../NotificationToast";

const PublicLayout = () => {
  return (
    <NetworkStatusGuard
      backendUrl={import.meta.env.VITE_BACKEND_URL}
      bgClass="bg-[#F8F9FD]"
    >
      <div className="min-h-screen bg-[#F8F9FD]">
        <Outlet />
        <NotificationToast />
      </div>
    </NetworkStatusGuard>
  );
};

export default PublicLayout;
