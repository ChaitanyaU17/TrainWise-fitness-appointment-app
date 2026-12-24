import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";

export const AppContext = createContext();

const AppContextProvider = (props) => {
  const currencySymbol = import.meta.env.VITE_CURRENCY || "$";
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [trainers, setTrainers] = useState([]);
  const [isTrainersLoading, setIsTrainersLoading] = useState(true);
  const [token, setToken] = useState(
    localStorage.getItem("token") ? localStorage.getItem("token") : false
  );
  const [userData, setUserData] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const getTrainersData = async () => {
    setIsTrainersLoading(true);
    try {
      const { data } = await axios.get(backendUrl + "/api/trainer/list");
      if (data.success) {
        setTrainers(data.trainers);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsTrainersLoading(false);
    }
  };

  const loadUserProfileData = async () => {
    setIsProfileLoading(true);
    try {
      const { data } = await axios.get(backendUrl + "/api/user/get-profile", {
        headers: { token },
      });

      if (data.success && data.userData) {
        setUserData(data.userData);
      } else {
        const msg = data.message?.toLowerCase() || "";
        if (
          !data.userData ||
          msg.includes("authorized") ||
          msg.includes("jwt") ||
          msg.includes("signature") ||
          msg.includes("invalid token") ||
          msg.includes("expired")
        ) {
          localStorage.removeItem("token");
          setToken(false);
          setUserData(false);
        }
        if (data.message) {
          toast.error(data.message);
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsProfileLoading(false);
    }
  };

  useEffect(() => {
    getTrainersData();
  }, []);

  useEffect(() => {
    if (token) {
      loadUserProfileData();
    } else {
      setUserData(false);
    }
  }, [token]);

  const value = {
    trainers,
    isTrainersLoading,
    getTrainersData,
    currencySymbol,
    backendUrl,
    token,
    setToken,
    userData,
    setUserData,
    isProfileLoading,
    loadUserProfileData,
  };

  return (
    <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
  );
};

export default AppContextProvider;
