import { useContext, useEffect, useState } from "react";
import { AdminContext } from "../../context/AdminContext";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import { TableRowsSkeleton } from "../../components/Shimmer";

const AllApointments = () => {
  const { aToken, appointments, isAppointmentsLoading, getAllAppointments, cancleAppointment } =
    useContext(AdminContext);
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (aToken) {
      getAllAppointments();
    }
  }, [aToken]);

  const filteredAppointments = appointments.filter((item) => {
    const matchesStatus =
      statusFilter === "All"
        ? true
        : statusFilter === "Upcoming"
          ? !item.cancelled && !item.isCompleted
          : statusFilter === "Completed"
            ? item.isCompleted
            : item.cancelled;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.userData?.name?.toLowerCase().includes(query) ||
      item.trainerData?.name?.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  const filterTabs = ["All", "Upcoming", "Completed", "Cancelled"];

  return (
    <div className="w-full p-4 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">
            All Appointments
          </h1>
          <p className="text-sm text-gray-500">
            Monitor and manage all client-trainer bookings across the platform.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client or trainer..."
            className="border border-gray-200 bg-white rounded-full px-4 py-1.5 text-sm focus:outline-primary w-full sm:w-56"
          />
          <div className="flex flex-wrap gap-2">
            {filterTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm rounded-full border transition-all ${
                  statusFilter === tab
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-gray-600 border-gray-200 hover:border-primary/50"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl text-sm overflow-hidden">
        <div className="hidden md:grid grid-cols-[0.5fr_2fr_0.8fr_2.2fr_2fr_1fr_1fr] gap-2 py-3.5 px-6 border-b bg-gray-50/70 font-medium text-gray-700">
          <p>#</p>
          <p>Client</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Trainer</p>
          <p>Fees</p>
          <p>Action</p>
        </div>

        {isAppointmentsLoading && appointments.length === 0 ? (
          <TableRowsSkeleton count={6} />
        ) : filteredAppointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center min-h-[45vh]">
            <img
              className="w-14 h-14 opacity-60 mb-3"
              src={assets.appointment_icon}
              alt=""
            />
            <p className="text-base font-medium text-gray-700">
              {appointments.length === 0
                ? "No Appointments Yet"
                : "No Matching Appointments"}
            </p>
            <p className="text-sm text-gray-400 mt-1 max-w-sm">
              {appointments.length === 0
                ? "Appointments booked by users will appear here."
                : "Try clearing the search query or switching filter tabs."}
            </p>
          </div>
        ) : (
          <div className="divide-y max-h-[75vh] overflow-y-auto">
            {filteredAppointments.map((item, index) => (
              <div
                className="flex flex-col md:grid md:grid-cols-[0.5fr_2fr_0.8fr_2.2fr_2fr_1fr_1fr] gap-3 md:gap-2 md:items-center text-gray-600 py-4 px-5 md:px-6 hover:bg-gray-50 transition-colors"
                key={item._id}
              >
                <p className="hidden md:block text-gray-400">{index + 1}</p>

                <div className="flex items-center justify-between md:justify-start gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      className="w-9 h-9 rounded-full object-cover shrink-0 bg-gray-100"
                      src={item.userData.image}
                      alt={item.userData.name}
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-gray-800 truncate">
                        {item.userData.name}
                      </p>
                      <p className="text-xs text-gray-400 md:hidden">
                        Age: {calculateAge(item.userData.dob)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs border border-primary/50 text-gray-600 px-2 py-0.5 rounded-full md:hidden">
                    {item.payment ? "Online" : "CASH"}
                  </span>
                </div>

                <p className="hidden md:block">
                  {calculateAge(item.userData.dob)}
                </p>

                <p className="text-xs sm:text-sm text-gray-600">
                  {slotDateFormat(item.slotDate)}, {item.slotTime}
                </p>

                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    className="w-8 h-8 rounded-full object-cover shrink-0 bg-gray-100"
                    src={item.trainerData.image}
                    alt={item.trainerData.name}
                  />
                  <p className="truncate text-gray-700 font-medium md:font-normal">
                    {item.trainerData.name}
                  </p>
                </div>

                <div className="flex items-center justify-between md:contents">
                  <p className="font-medium text-gray-800">
                    {currency}
                    {item.amount}
                  </p>

                  {item.cancelled ? (
                    <p className="text-red-500 text-xs font-medium">Cancelled</p>
                  ) : item.isCompleted ? (
                    <p className="text-green-600 text-xs font-medium">
                      Completed
                    </p>
                  ) : (
                    <img
                      onClick={() => cancleAppointment(item._id)}
                      title="Cancel appointment"
                      className="w-9 cursor-pointer hover:scale-110 transition-transform"
                      src={assets.cancel_icon}
                      alt="Cancel"
                    />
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

export default AllApointments;
