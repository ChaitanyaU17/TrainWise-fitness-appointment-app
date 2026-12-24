import trainerModel from "../models/trainerModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";
import appointmentModel from "../models/appointmentModel.js";
import { sendErrorResponse } from "../utils/errorResponse.js";

const DEFAULT_TRAINER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none"><rect width="128" height="128" fill="#F3F4F6"/><circle cx="64" cy="46" r="22" fill="#9CA3AF"/><path d="M24 114c0-22.091 17.909-40 40-40s40 17.909 40 40" fill="#9CA3AF"/></svg>'
  );

const loginTrainer = async (req, res) => {

  try {

      const { email, password } = req.body
      const user = await trainerModel.findOne({ email })

      if (!user) {
          return res.json({ success: false, message: "Invalid credentials" })
      }

      const isMatch = await bcrypt.compare(password, user.password)

      if (isMatch) {
          const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
          res.json({ success: true, token })
      } else {
          res.json({ success: false, message: "Invalid credentials" })
      }


  } catch (error) {
      sendErrorResponse(res, error)
  }
}

const appointmentsTrainer = async (req, res) => {
  try {

      const trainerId = req.user.id
      const appointments = await appointmentModel.find({ trainerId })

      res.json({ success: true, appointments })

  } catch (error) {
      sendErrorResponse(res, error)
  }
}

const appointmentCancle = async (req, res) => {
  try {

      const { appointmentId } = req.body
      const trainerId = req.user.id

      const appointmentData = await appointmentModel.findById(appointmentId)
      if (!appointmentData || appointmentData.trainerId !== trainerId) {
          return res.json({ success: false, message: 'Cancellation Failed' })
      }
      if (appointmentData.cancelled || appointmentData.isCompleted) {
          return res.json({ success: false, message: 'Appointment cannot be cancelled' })
      }

      await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })

      const { slotDate, slotTime } = appointmentData
      const trainerData = await trainerModel.findById(trainerId)
      if (trainerData?.slots_booked?.[slotDate]) {
          const updatedSlots = trainerData.slots_booked[slotDate].filter(e => e !== slotTime)
          await trainerModel.findByIdAndUpdate(trainerId, { [`slots_booked.${slotDate}`]: updatedSlots })
      }

      res.json({ success: true, message: 'Appointment Cancelled' })

  } catch (error) {
      sendErrorResponse(res, error)
  }

}

const appointmentComplete = async (req, res) => {
  try {

      const { appointmentId } = req.body
      const trainerId = req.user.id

      const appointmentData = await appointmentModel.findById(appointmentId)
      if (appointmentData && appointmentData.trainerId === trainerId) {
          await appointmentModel.findByIdAndUpdate(appointmentId, { isCompleted: true })
          return res.json({ success: true, message: 'Appointment Completed' })
      }

      res.json({ success: false, message: 'Mark Completed Failed' })

  } catch (error) {
      sendErrorResponse(res, error)
  }

}

const trainerList = async (req, res) => {
  try {

      const trainers = await trainerModel.find({}).select(['-password', '-email'])
      res.json({ success: true, trainers })

  } catch (error) {
      sendErrorResponse(res, error)
  }

}

const changeAvailablity = async (req, res) => {
  try {

      const { trainerId } = req.body

      const trainerData = await trainerModel.findById(trainerId)
      if (!trainerData) {
          return res.json({ success: false, message: 'Trainer not found' })
      }
      await trainerModel.findByIdAndUpdate(trainerId, { available: !trainerData.available })
      res.json({ success: true, message: 'Availablity Changed' })

  } catch (error) {
      sendErrorResponse(res, error)
  }
}

const trainerProfile = async (req, res) => {
  try {

      const trainerId = req.user.id
      const profileData = await trainerModel.findById(trainerId).select('-password')
      if (!profileData) {
          return res.json({ success: false, message: 'Trainer not found' })
      }

      res.json({ success: true, profileData })

  } catch (error) {
      sendErrorResponse(res, error)
  }
}

const updateTrainerProfile = async (req, res) => {
  const imageFile = req.file

  try {

      const { fees, address, available, about, removeImage } = req.body
      const trainerId = req.user.id

      const numericFees = Number(fees)
      if (!Number.isFinite(numericFees) || numericFees < 0) {
          return res.json({ success: false, message: 'Please enter valid fees' })
      }

      let parsedAddress = address
      if (typeof address === 'string') {
          try {
              parsedAddress = JSON.parse(address)
          } catch {
              return res.json({ success: false, message: 'Invalid address format' })
          }
      }

      const parsedAvailable = available === true || available === 'true'
      const updateFields = { fees: numericFees, address: parsedAddress, available: parsedAvailable }
      if (about !== undefined) {
          updateFields.about = about
      }

      if (imageFile) {
          const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
              resource_type: 'image',
              transformation: [{ width: 800, height: 800, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
          })
          updateFields.image = imageUpload.secure_url
      } else if (removeImage === true || removeImage === 'true') {
          updateFields.image = DEFAULT_TRAINER_IMAGE
      }

      await trainerModel.findByIdAndUpdate(trainerId, updateFields)

      res.json({ success: true, message: 'Profile Updated' })

  } catch (error) {
      sendErrorResponse(res, error)
  } finally {
      if (imageFile?.path) {
          fs.unlink(imageFile.path, () => {})
      }
  }
}

const trainerDashboard = async (req, res) => {
  try {

      const trainerId = req.user.id

      const appointments = await appointmentModel.find({ trainerId }).sort({ date: -1 })

      let earnings = 0
      const clientIds = new Set()

      for (const item of appointments) {
          if (!item.cancelled && (item.isCompleted || item.payment)) {
              earnings += item.amount
          }
          clientIds.add(item.userId)
      }

      const dashData = {
          earnings,
          appointments: appointments.length,
          patients: clientIds.size,
          latestAppointments: appointments
      }

      res.json({ success: true, dashData })

  } catch (error) {
      sendErrorResponse(res, error)
  }
}

export {
  loginTrainer,
  appointmentsTrainer,
  appointmentCancle,
  trainerList,
  changeAvailablity,
  appointmentComplete,
  trainerDashboard,
  trainerProfile,
  updateTrainerProfile
}