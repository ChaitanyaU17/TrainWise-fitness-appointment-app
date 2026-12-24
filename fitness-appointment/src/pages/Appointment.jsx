import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { optimizeImageUrl } from "../utils/imageUtils";
import { assets } from "../assets/assets";
import RelatedTrainers from "../components/RelatedTrainers";
import { AppointmentDetailSkeleton } from "../components/Shimmer";
import {toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";

const Appointment = () => {
  const { trainerId } = useParams();
  const { trainers, isTrainersLoading, currencySymbol, backendUrl, token, setToken, getTrainersData } = useContext(AppContext);
  const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  const [trainerInfo, setTrainerInfo] = useState(null);

  const [trainerSlots, setTrainerSlots] = useState([]);
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotTime, setSlotTime] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef(null);
  const navigate = useNavigate();

  const fetchTrainerInfo = async () => {
    const trainerInfo = trainers.find((trainer) => trainer._id === trainerId);
    setTrainerInfo(trainerInfo);
  };

  const getAvaliableSlots = async () => {
    if (!trainerInfo) return;

    const today = new Date();
    const allSlots = [];

    for (let i = 0; i < 7; i++) {
      let currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);

      let endTime = new Date(today);
      endTime.setDate(today.getDate() + i);
      endTime.setHours(24, 0, 0, 0);

      if (i === 0) {
        currentDate.setHours(
          currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10
        );
        currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0);
      } else {
        currentDate.setHours(10);
        currentDate.setMinutes(0);
      }

      let timeSlots = [];

      while (currentDate < endTime) {
        let formattedTime = currentDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

        let day = currentDate.getDate();
        let month = currentDate.getMonth() + 1;
        let year = currentDate.getFullYear();

        const slotDate = `${day}_${month}_${year}`;
        const slotTimeKey = formattedTime;

        const isSlotAvailable =
          trainerInfo.slots_booked &&
          trainerInfo.slots_booked[slotDate] &&
          trainerInfo.slots_booked[slotDate].includes(slotTimeKey)
            ? false
            : true;

        if (isSlotAvailable) {
          timeSlots.push({
            datetime: new Date(currentDate),
            time: formattedTime,
          });
        }

        currentDate.setMinutes(currentDate.getMinutes() + 30);
      }

      if (timeSlots.length > 0) {
        allSlots.push(timeSlots);
      }
    }

    setTrainerSlots(allSlots);
    setSlotIndex(0);
    setSlotTime("");
  };
  

  const bookAppointment = async () => {
    if (!token) {
      toast.warn('Login to book appointment');
      return navigate('/login');
    }

    if (!trainerSlots[slotIndex]?.[0] || !slotTime) {
      return toast.warn('Please select a date and time slot');
    }

    setIsBooking(true);
    try {
      const date = trainerSlots[slotIndex][0].datetime;

      let day = date.getDate();
      let month = date.getMonth()+1;
      let year = date.getFullYear();

      const slotDate = day + "_" + month + "_" + year;

      const {data} = await axios.post(backendUrl + '/api/user/book-appointment', {trainerId, slotDate, slotTime}, {headers: {token}});
      if (data.success) {
        toast.success(data.message);
        getTrainersData();
        navigate('/my-appointments');
      } else {
        const msg = data.message?.toLowerCase() || '';
        if (msg.includes('authorized') || msg.includes('jwt') || msg.includes('signature')) {
          localStorage.removeItem('token');
          setToken(false);
          navigate('/login');
        }
        toast.error(data.message);
      }

    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsBooking(false);
    }
  }

  useEffect(() => {
    fetchTrainerInfo();
  }, [trainers, trainerId]);

  const optimizedTrainerImg = trainerInfo ? optimizeImageUrl(trainerInfo.image, 500) : "";

  useEffect(() => {
    setImgLoaded(Boolean(imgRef.current?.complete && imgRef.current?.naturalWidth > 0));
  }, [optimizedTrainerImg]);

  useEffect(() => {
    getAvaliableSlots();
  }, [trainerInfo]);

  useEffect(() => {
    // console.log(trainerSlots);
  }, [trainerSlots]);

  if (isTrainersLoading) {
    return <AppointmentDetailSkeleton />;
  }

  if (!trainerInfo) {
    return (
      <div className="py-16 text-center text-gray-500">
        Trainer not found.
      </div>
    );
  }

  return (
      <div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <div
            className={`w-full sm:w-72 shrink-0 h-64 sm:h-72 rounded-lg overflow-hidden ${
              imgLoaded ? "bg-primary" : "shimmer-bg"
            }`}
          >
            <img
              ref={imgRef}
              decoding="async"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgLoaded(true)}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
              src={optimizedTrainerImg}
              alt={trainerInfo.name}
            />
          </div>
          <div className="flex-1 border border-gray-400 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0 relative z-10">
            <p className="flex items-center gap-2 text-2xl font-medium text-gray-900">
              {trainerInfo.name}{" "}
              <img className="w-5" src={assets.verified_icon} alt="" />
            </p>
            <div className="flex items-center gap-2 text-sm mt-1 text-gray-600">
              <p>
                {trainerInfo.degree} - {trainerInfo.speciality}
              </p>
              <button className="py-0.5 px-2 border text-xs rounded-full">
                {trainerInfo.experience}
              </button>
            </div>

            <div>
              <p className="flex items-center gap-1 text-sm font-medium text-gray-900 mt-3">
                About <img src={assets.info_icon} alt="" />
              </p>
              <p className="text-sm text-gray-500 max-w-[700px] mt-1">
                {trainerInfo.about}
              </p>
            </div>
            <p className="text-gray-500 font-medium mt-4">
              Appointment fee:{" "}
              <span className="text-gray-600">
                {currencySymbol}
                {trainerInfo.fees}
              </span>
            </p>
          </div>
        </div>

        <div className="sm:ml-72 sm:pl-4 mt-4 font-medium text-gray-700">
          <p>Booking Slots</p>
          <div className="flex gap-3 items-center w-full overflow-x-scroll mt-4 ">
            {trainerSlots.length > 0 &&
              trainerSlots.map((item, index) => (
                <div
                  onClick={() => {
                    setSlotIndex(index);
                    setSlotTime("");
                  }}
                  className={`text-center py-6 min-w-16 rounded-full cursor-pointer ${
                    slotIndex === index
                      ? "bg-primary text-white"
                      : "border border-gray-50"
                  } `}
                  key={index}
                >
                  <p>{item[0] && daysOfWeek[item[0].datetime.getDay()]}</p>
                  <p>{item[0] && item[0].datetime.getDate()}</p>
                </div>
              ))}
          </div>
          <div className="flex items-center w-full gap-3 mt-4 overflow-x-scroll pb-3">
            {trainerSlots[slotIndex]?.map((item, index) => (
                <p
                  onClick={() => setSlotTime(item.time)}
                  className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full cursor-pointer ${
                    item.time === slotTime
                      ? "bg-primary text-white"
                      : "text-gray-400 border border-gray-300"
                  }`}
                  key={index}
                >
                  {item.time.toLowerCase()}
                </p>
              ))}
          </div>
          <button
            onClick={bookAppointment}
            disabled={isBooking}
            className="bg-primary text-white text-sm font-light px-14 py-3 rounded-full my-6 disabled:opacity-60"
          >
            {isBooking ? "Booking..." : "Book an Appointment"}
          </button>
        </div>

        <RelatedTrainers
          trainerId={trainerId}
          speciality={trainerInfo.speciality}
        />
      </div>
  );
};

export default Appointment;
