import { useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { TrainerContext } from '../../context/TrainerContext'
import { assets } from '../../assets/assets'
import { AppContext } from '../../context/AppContext'
import { DashboardSkeleton } from '../../components/Shimmer'

const TrainerDashboard = () => {

  const { dToken, dashData, isDashLoading, getDashData, cancelAppointment, completeAppointment } = useContext(TrainerContext)
  const { slotDateFormat, currency } = useContext(AppContext)
  const navigate = useNavigate()

  useEffect(() => {
    if (dToken) {
      getDashData()
    }
  }, [dToken])

  if (isDashLoading && !dashData) {
    return <DashboardSkeleton />
  }

  if (!dashData) {
    return null
  }

  const upcomingCount = dashData.latestAppointments.filter(
    (item) => !item.cancelled && !item.isCompleted
  ).length
  const completedCount = dashData.latestAppointments.filter(
    (item) => item.isCompleted
  ).length

  return (
    <div className='w-full p-4 sm:p-6'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6'>
        <div>
          <h1 className='text-xl sm:text-2xl font-semibold text-gray-800'>Trainer Dashboard</h1>
          <p className='text-sm text-gray-500'>Overview of your sessions, clients, and earnings.</p>
        </div>
        <button
          onClick={() => navigate('/trainer-profile')}
          className='self-start sm:self-auto px-5 py-2 text-sm border border-primary text-primary rounded-full hover:bg-primary hover:text-white transition-all'
        >
          Manage Profile
        </button>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
        <div className='flex items-center gap-3 bg-white p-5 rounded-xl border border-gray-200 hover:border-primary/40 hover:shadow-sm transition-all'>
          <img className='w-12 h-12 sm:w-14 sm:h-14 shrink-0' src={assets.earning_icon} alt='' />
          <div>
            <p className='text-xl sm:text-2xl font-semibold text-gray-800'>{currency}{dashData.earnings}</p>
            <p className='text-sm text-gray-500'>Total Earnings</p>
          </div>
        </div>

        <div className='flex items-center gap-3 bg-white p-5 rounded-xl border border-gray-200 hover:border-primary/40 hover:shadow-sm transition-all'>
          <img className='w-12 h-12 sm:w-14 sm:h-14 shrink-0' src={assets.appointments_icon} alt='' />
          <div>
            <p className='text-xl sm:text-2xl font-semibold text-gray-800'>{dashData.appointments}</p>
            <p className='text-sm text-gray-500'>Total Bookings</p>
          </div>
        </div>

        <div className='flex items-center gap-3 bg-white p-5 rounded-xl border border-gray-200 hover:border-primary/40 hover:shadow-sm transition-all'>
          <img className='w-12 h-12 sm:w-14 sm:h-14 shrink-0' src={assets.patients_icon} alt='' />
          <div>
            <p className='text-xl sm:text-2xl font-semibold text-gray-800'>{dashData.patients}</p>
            <p className='text-sm text-gray-500'>Unique Clients</p>
          </div>
        </div>

        <div className='flex items-center gap-3 bg-white p-5 rounded-xl border border-gray-200 hover:border-primary/40 hover:shadow-sm transition-all'>
          <img className='w-12 h-12 sm:w-14 sm:h-14 shrink-0' src={assets.tick_icon} alt='' />
          <div>
            <p className='text-xl sm:text-2xl font-semibold text-gray-800'>
              {upcomingCount} <span className='text-sm font-normal text-gray-400'>/ {completedCount} done</span>
            </p>
            <p className='text-sm text-gray-500'>Upcoming Sessions</p>
          </div>
        </div>
      </div>

      <div className='bg-white border border-gray-200 rounded-xl mt-6 overflow-hidden'>
        <div className='flex items-center justify-between px-5 py-4 border-b'>
          <div className='flex items-center gap-2.5'>
            <img className='w-5' src={assets.list_icon} alt='' />
            <p className='font-semibold text-gray-800'>Latest Bookings</p>
          </div>
          <button
            onClick={() => navigate('/trainer-appointments')}
            className='text-xs sm:text-sm text-primary font-medium hover:underline'
          >
            View All
          </button>
        </div>

        {dashData.latestAppointments.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-14 px-4 text-center'>
            <img className='w-12 h-12 opacity-60 mb-3' src={assets.appointments_icon} alt='' />
            <p className='text-gray-700 font-medium'>No bookings yet</p>
            <p className='text-sm text-gray-400 mt-1'>
              When clients schedule sessions with you, they will appear here.
            </p>
          </div>
        ) : (
          <div className='divide-y'>
            {dashData.latestAppointments.slice(0, 6).map((item) => (
              <div
                className='flex flex-wrap sm:flex-nowrap items-center justify-between px-5 py-3.5 gap-3 hover:bg-gray-50 transition-colors'
                key={item._id}
              >
                <div className='flex items-center gap-3 min-w-0 flex-1'>
                  <img
                    className='rounded-full w-10 h-10 object-cover shrink-0 bg-gray-100'
                    src={item.userData.image}
                    alt={item.userData.name}
                  />
                  <div className='min-w-0 text-sm'>
                    <p className='text-gray-800 font-medium truncate'>{item.userData.name}</p>
                    <p className='text-gray-500 text-xs sm:text-sm'>
                      {slotDateFormat(item.slotDate)} · {item.slotTime}
                    </p>
                  </div>
                </div>

                <div className='flex items-center gap-3 sm:gap-5'>
                  <span className='text-xs border border-primary/50 text-gray-600 px-2.5 py-0.5 rounded-full'>
                    {item.payment ? 'Online' : 'CASH'}
                  </span>
                  <p className='text-sm font-medium text-gray-700 min-w-12 text-right'>
                    {currency}{item.amount}
                  </p>
                  {item.cancelled ? (
                    <p className='text-red-500 text-xs font-medium min-w-20 text-right'>Cancelled</p>
                  ) : item.isCompleted ? (
                    <p className='text-green-600 text-xs font-medium min-w-20 text-right'>Completed</p>
                  ) : (
                    <div className='flex items-center gap-1 min-w-20 justify-end'>
                      <img
                        onClick={() => cancelAppointment(item._id)}
                        title='Cancel appointment'
                        className='w-9 cursor-pointer hover:scale-110 transition-transform'
                        src={assets.cancel_icon}
                        alt='Cancel'
                      />
                      <img
                        onClick={() => completeAppointment(item._id)}
                        title='Mark completed'
                        className='w-9 cursor-pointer hover:scale-110 transition-transform'
                        src={assets.tick_icon}
                        alt='Complete'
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
  )
}

export default TrainerDashboard
