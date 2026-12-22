import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const NotificationToast = () => {
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss={false}
      draggable
      pauseOnHover
      theme="colored"
      toastStyle={{
        borderRadius: "12px",
        fontSize: "0.92rem",
        fontWeight: 500,
        boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
        fontFamily: "Outfit, sans-serif",
      }}
    />
  );
};

export default NotificationToast;
