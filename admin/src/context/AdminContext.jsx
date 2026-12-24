import axios from "axios";
import { useState, createContext } from "react";
import { toast } from "react-toastify";

export const AdminContext = createContext();

const AdminContextProvider = (props) => {
  const [aToken, setAToken] = useState(
    localStorage.getItem("aToken") ? localStorage.getItem("aToken") : ""
  );
  const [trainers, setTrainers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [dashData, setDashData] = useState(false);
  const [isTrainersLoading, setIsTrainersLoading] = useState(false);
  const [isAppointmentsLoading, setIsAppointmentsLoading] = useState(false);
  const [isDashLoading, setIsDashLoading] = useState(false);

  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const handleAuthFailure = (message) => {
    const msg = message?.toLowerCase() || "";
    if (
      msg.includes("authorized") ||
      msg.includes("jwt") ||
      msg.includes("signature") ||
      msg.includes("invalid token") ||
      msg.includes("expired")
    ) {
      localStorage.removeItem("aToken");
      setAToken("");
    }
    toast.error(message);
  };

  const getAllTrainers = async () => {
    setIsTrainersLoading(true);
    try {
      const { data } = await axios.post(
        backendUrl + "/api/admin/all-trainers",
        {},
        { headers: { aToken } }
      );
      if (data.success) {
        setTrainers(data.trainers);
      } else {
        handleAuthFailure(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsTrainersLoading(false);
    }
  };

  const changeAvailability = async (trainerId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/admin/change-availability",
        { trainerId },
        { headers: { aToken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAllTrainers();
      } else {
        handleAuthFailure(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const deleteTrainer = async (trainerId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/admin/delete-trainer",
        { trainerId },
        { headers: { aToken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAllTrainers();
        getDashData();
        return true;
      } else {
        handleAuthFailure(data.message);
        return false;
      }
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const updateTrainer = async (formData) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/admin/update-trainer",
        formData,
        { headers: { aToken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAllTrainers();
        getDashData();
        return true;
      } else {
        handleAuthFailure(data.message);
        return false;
      }
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const getAllAppointments = async () => {
    setIsAppointmentsLoading(true);
    try {
      const { data } = await axios.get(backendUrl + "/api/admin/appointments", {
        headers: { aToken },
      });
      if (data.success) {
        setAppointments(data.appointments);
      } else {
        handleAuthFailure(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsAppointmentsLoading(false);
    }
  };

  const cancleAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/admin/cancle-appointment",
        { appointmentId },
        { headers: { aToken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAllAppointments();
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
      const { data } = await axios.get(backendUrl + "/api/admin/dashboard", {
        headers: { aToken },
      });
      if (data.success) {
        setDashData(data.dashData);
      } else {
        handleAuthFailure(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsDashLoading(false);
    }
  };

  const value = {
    aToken,
    setAToken,
    backendUrl,
    trainers,
    isTrainersLoading,
    getAllTrainers,
    changeAvailability,
    deleteTrainer,
    updateTrainer,
    appointments,
    setAppointments,
    isAppointmentsLoading,
    getAllAppointments,
    cancleAppointment,
    dashData,
    setDashData,
    isDashLoading,
    getDashData,
  };

  return (
    <AdminContext.Provider value={value}>
      {props.children}
    </AdminContext.Provider>
  );
};

export default AdminContextProvider;
