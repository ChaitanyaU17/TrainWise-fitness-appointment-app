import { createContext, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export const TrainerContext = createContext();

const TrainerContextProvider = (props) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [dToken, setDToken] = useState(localStorage.getItem("dToken") || "");
  const [appointments, setAppointments] = useState([]);
  const [dashData, setDashData] = useState(false);
  const [profileData, setProfileData] = useState(false);
  const [isAppointmentsLoading, setIsAppointmentsLoading] = useState(false);
  const [isDashLoading, setIsDashLoading] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const handleAuthFailure = (message) => {
    const msg = message?.toLowerCase() || "";
    if (
      msg.includes("authorized") ||
      msg.includes("jwt") ||
      msg.includes("signature") ||
      msg.includes("invalid token") ||
      msg.includes("expired")
    ) {
      localStorage.removeItem("dToken");
      setDToken("");
    }
    toast.error(message);
  };

  const getAppointments = async () => {
    setIsAppointmentsLoading(true);
    try {
      const { data } = await axios.get(
        backendUrl + "/api/trainer/appointments",
        { headers: { dToken } }
      );
      if (data.success) {
        setAppointments(data.appointments);
      } else {
        handleAuthFailure(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsAppointmentsLoading(false);
    }
  };

  const getProfileData = async () => {
    setIsProfileLoading(true);
    try {
      const { data } = await axios.get(backendUrl + "/api/trainer/profile", {
        headers: { dToken },
      });
      if (data.success) {
        setProfileData(data.profileData);
      } else {
        handleAuthFailure(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsProfileLoading(false);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/trainer/cancel-appointment",
        { appointmentId },
        { headers: { dToken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAppointments();
        getDashData();
      } else {
        handleAuthFailure(data.message);
      }
    } catch (error) {
      toast.error(error.message);
      console.log(error);
    }
  };

  const completeAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/trainer/complete-appointment",
        { appointmentId },
        { headers: { dToken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAppointments();
        getDashData();
      } else {
        handleAuthFailure(data.message);
      }
    } catch (error) {
      toast.error(error.message);
      console.log(error);
    }
  };

  const getDashData = async () => {
    setIsDashLoading(true);
    try {
      const { data } = await axios.get(backendUrl + "/api/trainer/dashboard", {
        headers: { dToken },
      });
      if (data.success) {
        setDashData(data.dashData);
      } else {
        handleAuthFailure(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsDashLoading(false);
    }
  };

  const value = {
    dToken,
    setDToken,
    backendUrl,
    appointments,
    isAppointmentsLoading,
    getAppointments,
    cancelAppointment,
    completeAppointment,
    dashData,
    isDashLoading,
    getDashData,
    profileData,
    setProfileData,
    isProfileLoading,
    getProfileData,
  };

  return (
    <TrainerContext.Provider value={value}>
      {props.children}
    </TrainerContext.Provider>
  );
};

export default TrainerContextProvider;
