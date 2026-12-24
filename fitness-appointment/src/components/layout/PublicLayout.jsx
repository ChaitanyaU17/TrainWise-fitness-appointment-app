import { Outlet } from "react-router-dom";
import Navbar from "../Navbar";
import Footer from "../Footer";
import NetworkStatusGuard from "../NetworkStatusGuard";
import NotificationToast from "../NotificationToast";

const PublicLayout = () => {
  return (
    <NetworkStatusGuard
      backendUrl={import.meta.env.VITE_BACKEND_URL}
      bgClass="bg-white"
    >
      <div className="mx-4 sm:mx-[10%]">
        <Navbar />
        <Outlet />
        <Footer />
        <NotificationToast />
      </div>
    </NetworkStatusGuard>
  );
};

export default PublicLayout;
