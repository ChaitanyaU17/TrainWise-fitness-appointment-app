import validator from 'validator';
import bcrypt from 'bcrypt';
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';
import trainerModel from '../models/trainerModel.js';
import jwt from 'jsonwebtoken';
import appointmentModel from '../models/appointmentModel.js';
import userModel from '../models/userModel.js';
import { sendErrorResponse } from '../utils/errorResponse.js';

const DEFAULT_TRAINER_IMAGE =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none"><rect width="128" height="128" fill="#F3F4F6"/><circle cx="64" cy="46" r="22" fill="#9CA3AF"/><path d="M24 114c0-22.091 17.909-40 40-40s40 17.909 40 40" fill="#9CA3AF"/></svg>'
    );

const addTrainer = async (req, res) => {
    const imageFile = req.file;

    try {
        const { name, email, password, speciality, degree, experience, about, fees, address } = req.body;

        if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address || !imageFile) {
            return res.json({ success: false, message: "Missing Details" });
        }

        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" });
        }

        const numericFees = Number(fees);
        if (!Number.isFinite(numericFees) || numericFees < 0) {
            return res.json({ success: false, message: "Please enter valid fees" });
        }

        let parsedAddress;
        try {
            parsedAddress = JSON.parse(address);
        } catch {
            return res.json({ success: false, message: "Invalid address format" });
        }

        const existingTrainer = await trainerModel.findOne({ email });
        if (existingTrainer) {
            return res.json({ success: false, message: "Trainer with this email already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
            resource_type: "image",
            transformation: [{ width: 800, height: 800, crop: "limit", quality: "auto", fetch_format: "auto" }],
        });
        const imageUrl = imageUpload.secure_url;

        const trainerData = {
            name,
            email,
            image: imageUrl,
            password: hashedPassword,
            speciality,
            degree,
            experience,
            about,
            fees: numericFees,
            address: parsedAddress,
            date: Date.now()
        };

        const newTrainer = new trainerModel(trainerData);
        await newTrainer.save();
        res.json({ success: true, message: 'Trainer Added' });

    } catch (error) {
        sendErrorResponse(res, error);
    } finally {
        if (imageFile?.path) {
            fs.unlink(imageFile.path, () => {});
        }
    }
}

const loginAdmin = async (req, res) => {
    try {

        const { email, password } = req.body

        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = jwt.sign({ role: 'admin', email }, process.env.JWT_SECRET, { expiresIn: '7d' })
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: "Invalid credentials" })
        }

    } catch (error) {
        sendErrorResponse(res, error)
    }

}

const allTrainers = async (req, res) => {
    try {
        const trainers = await trainerModel.find({}).select('-password');   
        res.json({success:true, trainers});
    } catch (error) {
        sendErrorResponse(res, error);
    }
}

const appointmentAdmin = async (req, res) => {
    try {
        const appointments = await appointmentModel.find({}).sort({ date: -1 });
        res.json({success:true, appointments})
    } catch (error) {
        sendErrorResponse(res, error);
    }
}

const appointmentCancle = async (req, res) => {
    try {

        const { appointmentId } = req.body
        const appointmentData = await appointmentModel.findById(appointmentId)
        if (!appointmentData) {
            return res.json({ success: false, message: 'Appointment not found' })
        }
        if (appointmentData.cancelled || appointmentData.isCompleted) {
            return res.json({ success: false, message: 'Appointment cannot be cancelled' })
        }

        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })

        const { trainerId, slotDate, slotTime } = appointmentData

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

const adminDashboard = async (req, res) => {
    try {
        const [trainersCount, availableTrainers, usersCount, appointmentsCount, latestAppointments, revenueAgg] = await Promise.all([
            trainerModel.countDocuments(),
            trainerModel.countDocuments({ available: true }),
            userModel.countDocuments(),
            appointmentModel.countDocuments(),
            appointmentModel.find({}).sort({ date: -1 }).limit(6),
            appointmentModel.aggregate([
                { $match: { cancelled: false, $or: [{ isCompleted: true }, { payment: true }] } },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ])
        ]);

        const dashData = {
            trainers: trainersCount,
            availableTrainers,
            appointments: appointmentsCount,
            patients: usersCount,
            revenue: revenueAgg[0]?.total || 0,
            latestAppointments
        }

        res.json({success: true, dashData});
    } catch (error) {
        sendErrorResponse(res, error)
    }
}

const deleteTrainer = async (req, res) => {
    try {
        const { trainerId } = req.body;
        if (!trainerId) {
            return res.json({ success: false, message: 'Trainer ID is required' });
        }

        const deletedTrainer = await trainerModel.findByIdAndDelete(trainerId);
        if (!deletedTrainer) {
            return res.json({ success: false, message: 'Trainer not found' });
        }

        await appointmentModel.updateMany(
            { trainerId, cancelled: false, isCompleted: false },
            { cancelled: true }
        );

        res.json({ success: true, message: 'Trainer Removed' });
    } catch (error) {
        sendErrorResponse(res, error);
    }
}

const updateTrainer = async (req, res) => {
    const imageFile = req.file;
    try {
        const { trainerId, name, speciality, degree, experience, about, fees, address, available, removeImage } = req.body;
        if (!trainerId) {
            return res.json({ success: false, message: 'Trainer ID is required' });
        }

        const existingTrainer = await trainerModel.findById(trainerId);
        if (!existingTrainer) {
            return res.json({ success: false, message: 'Trainer not found' });
        }

        const updateFields = {};
        if (name !== undefined) updateFields.name = name;
        if (speciality !== undefined) updateFields.speciality = speciality;
        if (degree !== undefined) updateFields.degree = degree;
        if (experience !== undefined) updateFields.experience = experience;
        if (about !== undefined) updateFields.about = about;
        if (available !== undefined) {
            updateFields.available = available === true || available === 'true';
        }
        if (fees !== undefined) {
            const numericFees = Number(fees);
            if (!Number.isFinite(numericFees) || numericFees < 0) {
                return res.json({ success: false, message: 'Please enter valid fees' });
            }
            updateFields.fees = numericFees;
        }
        if (address !== undefined) {
            try {
                updateFields.address = typeof address === 'string' ? JSON.parse(address) : address;
            } catch {
                return res.json({ success: false, message: 'Invalid address format' });
            }
        }

        if (imageFile) {
            const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
                resource_type: 'image',
                transformation: [{ width: 800, height: 800, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
            });
            updateFields.image = imageUpload.secure_url;
        } else if (removeImage === true || removeImage === 'true') {
            updateFields.image = DEFAULT_TRAINER_IMAGE;
        }

        await trainerModel.findByIdAndUpdate(trainerId, updateFields);
        res.json({ success: true, message: 'Trainer Updated' });
    } catch (error) {
        sendErrorResponse(res, error);
    } finally {
        if (imageFile?.path) {
            fs.unlink(imageFile.path, () => {});
        }
    }
}

export { addTrainer, loginAdmin, allTrainers, appointmentAdmin, appointmentCancle, adminDashboard, deleteTrainer, updateTrainer };
 