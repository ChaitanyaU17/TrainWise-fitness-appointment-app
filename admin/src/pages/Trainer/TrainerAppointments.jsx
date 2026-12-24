import { useContext, useEffect, useState } from 'react'
import { TrainerContext } from '../../context/TrainerContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'
import { TableRowsSkeleton } from '../../components/Shimmer'

const TrainerAppointments = () => {
  const { dToken, appointments, isAppointmentsLoading, getAppointments, cancelAppointment, completeAppointment } = useContext(TrainerContext)
  const { slotDateFormat, calculateAge, currency } = useContext(AppContext)
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    if (dToken) {
      getAppointments()
    }
  }, [dToken])

  const filteredAppointments = appointments.filter((item) => {
    if (statusFilter === 'Upcoming') return !item.cancelled && !item.isCompleted
    if (statusFilter === 'Completed') return item.isCompleted
    if (statusFilter === 'Cancelled') return item.cancelled
    return true
  })

  const filterTabs = ['All', 'Upcoming', 'Completed', 'Cancelled']

  return (
    <div className='w-full p-4 sm:p-6'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4'>
        <div>
          <h1 className='text-xl sm:text-2xl font-semibold text-gray-800'>All Appointments</h1>
          <p className='text-sm text-gray-500'>Manage your client bookings and session status.</p>
        </div>

        <div className='flex flex-wrap gap-2'>
          {filterTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm rounded-full border transition-all ${
                statusFilter === tab
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-primary/50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className='bg-white border border-gray-200 rounded-xl text-sm overflow-hidden'>
        <div className='hidden md:grid grid-cols-[0.5fr_2fr_1fr_0.8fr_2.5fr_1fr_1.2fr] gap-2 py-3.5 px-6 border-b bg-gray-50/70 font-medium text-gray-700'>
          <p>#</p>
          <p>Client</p>
          <p>Payment</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Fees</p>
          <p>Action</p>
        </div>

        {isAppointmentsLoading && appointments.length === 0 ? (
          <TableRowsSkeleton count={6} />
        ) : filteredAppointments.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-16 px-4 text-center min-h-[45vh]'>
            <img className='w-14 h-14 opacity-60 mb-3' src={assets.appointments_icon} alt='' />
            <p className='text-base font-medium text-gray-700'>
              {appointments.length === 0
                ? 'No Appointments Yet'
                : `No ${statusFilter.toLowerCase()} appointments`}
            </p>
            <p className='text-sm text-gray-400 mt-1 max-w-sm'>
              {appointments.length === 0
                ? 'Once clients book training sessions with you, they will show up in this table.'
                : 'Try switching to another filter tab to view your other bookings.'}
            </p>
          </div>
        ) : (
          <div className='divide-y max-h-[75vh] overflow-y-auto'>
            {filteredAppointments.map((item, index) => (
              <div
                className='flex flex-col md:grid md:grid-cols-[0.5fr_2fr_1fr_0.8fr_2.5fr_1fr_1.2fr] gap-3 md:gap-2 md:items-center text-gray-600 py-4 px-5 md:px-6 hover:bg-gray-50 transition-colors'
                key={item._id}
              >
                <p className='hidden md:block text-gray-400'>{index + 1}</p>

                <div className='flex items-center justify-between md:justify-start gap-3'>
                  <div className='flex items-center gap-2.5 min-w-0'>
                    <img
                      src={item.userData.image}
                      className='w-9 h-9 rounded-full object-cover shrink-0 bg-gray-100'
                      alt={item.userData.name}
                    />
                    <div className='min-w-0'>
                      <p className='font-medium text-gray-800 truncate'>{item.userData.name}</p>
                      <p className='text-xs text-gray-400 md:hidden'>
                        Age: {calculateAge(item.userData.dob)}
                      </p>
                    </div>
                  </div>
                  <p className='text-xs border border-primary/60 text-gray-700 px-2.5 py-0.5 rounded-full md:hidden'>
                    {item.payment ? 'Online' : 'CASH'}
                  </p>
                </div>

                <div className='hidden md:block'>
                  <p className='text-xs inline-block border border-primary/60 text-gray-700 px-2.5 py-0.5 rounded-full'>
                    {item.payment ? 'Online' : 'CASH'}
                  </p>
                </div>

                <p className='hidden md:block'>{calculateAge(item.userData.dob)}</p>

                <p className='text-xs sm:text-sm text-gray-600'>
                  {slotDateFormat(item.slotDate)}, {item.slotTime}
                </p>

                <div className='flex items-center justify-between md:contents'>
                  <p className='font-medium text-gray-800'>
                    {currency}{item.amount}
                  </p>

                  {item.cancelled ? (
                    <p className='text-red-500 text-xs font-medium'>Cancelled</p>
                  ) : item.isCompleted ? (
                    <p className='text-green-600 text-xs font-medium'>Completed</p>
                  ) : (
                    <div className='flex items-center gap-1'>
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

export default TrainerAppointments;
