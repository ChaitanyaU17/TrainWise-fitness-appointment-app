import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AdminContext } from "../../context/AdminContext";
import { assets } from "../../assets/assets";
import { AppContext } from "../../context/AppContext";
import { DashboardSkeleton } from "../../components/Shimmer";

const Dashboard = () => {
  const { dashData, isDashLoading, getDashData, cancleAppointment, aToken } =
    useContext(AdminContext);
  const { slotDateFormat, currency } = useContext(AppContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (aToken) {
      getDashData();
    }
  }, [aToken]);

  if (isDashLoading && !dashData) {
    return <DashboardSkeleton />;
  }

  if (!dashData) {
    return null;
  }

  return (
    <div className="w-full p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">
            Admin Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Platform overview of trainers, users, bookings, and revenue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => navigate("/trainer-list")}
            className="px-4 py-2 text-sm border border-gray-300 text-gray-700 bg-white rounded-full hover:border-primary hover:text-primary transition-all"
          >
            Manage Trainers
          </button>
          <button
            onClick={() => navigate("/add-trainer")}
            className="px-5 py-2 text-sm bg-primary text-white rounded-full hover:opacity-90 transition-all"
          >
            Add Trainer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => navigate("/trainer-list")}
          className="flex items-center gap-3 bg-white p-5 rounded-xl border border-gray-200 cursor-pointer hover:border-primary/40 hover:shadow-sm transition-all"
        >
          <img
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover shrink-0"
            src={assets.trainer_logo}
            alt=""
          />
          <div>
            <p className="text-xl sm:text-2xl font-semibold text-gray-800">
              {dashData.trainers}
            </p>
            <p className="text-sm text-gray-500">
              Trainers{" "}
              {typeof dashData.availableTrainers === "number" && (
                <span className="text-xs text-green-600">
                  ({dashData.availableTrainers} active)
                </span>
              )}
            </p>
          </div>
        </div>

        <div
          onClick={() => navigate("/all-appointments")}
          className="flex items-center gap-3 bg-white p-5 rounded-xl border border-gray-200 cursor-pointer hover:border-primary/40 hover:shadow-sm transition-all"
        >
          <img
            className="w-12 h-12 sm:w-14 sm:h-14 shrink-0"
            src={assets.appointment_icon}
            alt=""
          />
          <div>
            <p className="text-xl sm:text-2xl font-semibold text-gray-800">
              {dashData.appointments}
            </p>
            <p className="text-sm text-gray-500">Appointments</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white p-5 rounded-xl border border-gray-200 hover:border-primary/40 hover:shadow-sm transition-all">
          <img
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover shrink-0"
            src={assets.user_logo}
            alt=""
          />
          <div>
            <p className="text-xl sm:text-2xl font-semibold text-gray-800">
              {dashData.patients}
            </p>
            <p className="text-sm text-gray-500">Users</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white p-5 rounded-xl border border-gray-200 hover:border-primary/40 hover:shadow-sm transition-all">
          <img
            className="w-12 h-12 sm:w-14 sm:h-14 shrink-0"
            src={assets.earning_icon}
            alt=""
          />
          <div>
            <p className="text-xl sm:text-2xl font-semibold text-gray-800">
              {currency}
              {dashData.revenue ?? 0}
            </p>
            <p className="text-sm text-gray-500">Platform Revenue</p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl mt-6 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div className="flex items-center gap-2.5">
            <img className="rounded-full w-6" src={assets.list_icon} alt="" />
            <p className="font-semibold text-gray-800">Latest Bookings</p>
          </div>
          <button
            onClick={() => navigate("/all-appointments")}
            className="text-xs sm:text-sm text-primary font-medium hover:underline"
          >
            View All
          </button>
        </div>

        {dashData.latestAppointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 px-4 text-center">
            <img
              className="w-12 h-12 opacity-60 mb-3"
              src={assets.appointment_icon}
              alt=""
            />
            <p className="text-gray-700 font-medium">No bookings yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Recent client appointments across trainers will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {dashData.latestAppointments.map((item) => (
              <div
                className="flex flex-wrap sm:flex-nowrap items-center justify-between px-5 py-3.5 gap-3 hover:bg-gray-50 transition-colors"
                key={item._id}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <img
                    className="w-10 h-10 rounded-full object-cover shrink-0 bg-gray-100"
                    src={item.trainerData.image}
                    alt={item.trainerData.name}
                  />
                  <div className="min-w-0 text-sm">
                    <p className="text-gray-800 font-medium truncate">
                      {item.trainerData.name}
                      {item.userData?.name && (
                        <span className="text-gray-400 font-normal">
                          {" "}
                          · Client: {item.userData.name}
                        </span>
                      )}
                    </p>
                    <p className="text-gray-500 text-xs sm:text-sm">
                      {slotDateFormat(item.slotDate)} · {item.slotTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-5">
                  <span className="text-xs border border-primary/50 text-gray-600 px-2.5 py-0.5 rounded-full">
                    {item.payment ? "Online" : "CASH"}
                  </span>
                  <p className="text-sm font-medium text-gray-700 min-w-12 text-right">
                    {currency}
                    {item.amount}
                  </p>
                  {item.cancelled ? (
                    <p className="text-red-500 text-xs font-medium min-w-20 text-right">
                      Cancelled
                    </p>
                  ) : item.isCompleted ? (
                    <p className="text-green-600 text-xs font-medium min-w-20 text-right">
                      Completed
                    </p>
                  ) : (
                    <div className="min-w-20 flex justify-end">
                      <img
                        onClick={() => cancleAppointment(item._id)}
                        title="Cancel appointment"
                        className="w-9 cursor-pointer hover:scale-110 transition-transform"
                        src={assets.cancel_icon}
                        alt="Cancel"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
