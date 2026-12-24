import validator from 'validator';
import bcrypt from 'bcrypt';
import userModel from '../models/userModel.js';
import jwt from 'jsonwebtoken';
import { v2 as cloudinary } from 'cloudinary';
import trainerModel from '../models/trainerModel.js';
import appointmentModel from '../models/appointmentModel.js';
import razorpay from 'razorpay';
import crypto from 'crypto';
import fs from 'fs';
import { sendErrorResponse } from '../utils/errorResponse.js';

const registerUser = async (req, res) => {
    try {
        const {name, email, password} = req.body;

        if (!name || !email || !password) {
            return res.json({ success: false, message: 'Missing Details' });
        }
        
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: 'Enter a valid email' });
        }
        
        if (password.length < 8) {
            return res.json({ success: false, message: 'Enter a strong password' });
        }

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.json({ success: false, message: 'Email already registered' });
        }
        

        //hashing user password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const userData = {
            name,
            email,
            password : hashedPassword
        }

        const newUser = new userModel(userData);
        const user = await newUser.save();

        const token = jwt.sign({id:user._id}, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.json({success:true, token});


    } catch (error) {
        sendErrorResponse(res, error);
    }
}

const loginUser = async (req, res) => {
    try {
        const {email, password} = req.body;
        const user = await userModel.findOne({email});

        if (!user) {
            return res.json({success: false, message: 'User does not exist'});
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            const token = jwt.sign({id:user._id}, process.env.JWT_SECRET, { expiresIn: '7d' });
            res.json({success:true, token});
        } else {
            res.json({success:false, message:'Invalid Credentials'});
        }
    } catch (error) {
        sendErrorResponse(res, error);
    }
}

const getProfile = async (req, res) => {

    try {
        const { userId } = req.body
        const userData = await userModel.findById(userId).select('-password')

        res.json({ success: true, userData })

    } catch (error) {
        sendErrorResponse(res, error)
    }
}

const updateProfile = async (req, res) => {
    const imageFile = req.file;
    try {
        const userId = req.userId || req.body.userId;
        const { name, phone, address, dob, gender } = req.body;

        if (!name || !phone || !dob || !gender) {
            return res.json({ success: false, message: 'Data Missing' });
        }

        let parsedAddress;
        if (address) {
            try {
                parsedAddress = JSON.parse(address);
            } catch {
                return res.json({ success: false, message: 'Invalid address format' });
            }
        }

        await userModel.findByIdAndUpdate(userId, {
            name,
            phone,
            address: parsedAddress,
            dob,
            gender,
        });

        if (imageFile) {
            const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
                resource_type: 'image',
                transformation: [{ width: 600, height: 600, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
            });
            const imageUrl = imageUpload.secure_url;

            await userModel.findByIdAndUpdate(userId, { image: imageUrl });
        }

        return res.json({ success: true, message: 'Profile Updated' });
        
    } catch (error) {
        return sendErrorResponse(res, error, 500);
    } finally {
        if (imageFile?.path) {
            fs.unlink(imageFile.path, () => {});
        }
    }
};

const bookAppointment = async (req, res) => {

    try {

        const { userId, trainerId, slotDate, slotTime } = req.body
        if (!trainerId || !slotDate || !slotTime) {
            return res.json({ success: false, message: 'Please select a date and time slot' })
        }
        if (!/^\d{1,2}_\d{1,2}_\d{4}$/.test(slotDate)) {
            return res.json({ success: false, message: 'Invalid slot date format' })
        }

        const existingTrainer = await trainerModel.findById(trainerId).select("-password")
        if (!existingTrainer) {
            return res.json({ success: false, message: 'Trainer Not Found' })
        }
        if (!existingTrainer.available) {
            return res.json({ success: false, message: 'Trainer Not Available' })
        }

        // Atomically reserve the slot only if it is not already booked
        const updatedTrainer = await trainerModel.findOneAndUpdate(
            {
                _id: trainerId,
                available: true,
                [`slots_booked.${slotDate}`]: { $ne: slotTime }
            },
            {
                $addToSet: { [`slots_booked.${slotDate}`]: slotTime }
            },
            { new: true }
        ).select("-password")

        if (!updatedTrainer) {
            return res.json({ success: false, message: 'Slot Not Available' })
        }

        try {
            const userData = await userModel.findById(userId).select("-password")
            if (!userData) {
                throw new Error('User not found')
            }

            const trainerSnapshot = updatedTrainer.toObject()
            delete trainerSnapshot.slots_booked

            const appointmentData = {
                userId,
                trainerId,
                userData,
                trainerData: trainerSnapshot,
                amount: updatedTrainer.fees,
                slotTime,
                slotDate,
                date: Date.now()
            }

            const newAppointment = new appointmentModel(appointmentData)
            await newAppointment.save()

            res.json({ success: true, message: 'Appointment Booked' })
        } catch (saveError) {
            await trainerModel.findByIdAndUpdate(trainerId, {
                $pull: { [`slots_booked.${slotDate}`]: slotTime }
            })
            throw saveError
        }

    } catch (error) {
        sendErrorResponse(res, error)
    }

}

const listAppointment = async (req, res) => {
    try {
        const {userId} = req.body;
        const appointments = await appointmentModel.find({userId});

        res.json({success:true, appointments});
    } catch (error) {
        sendErrorResponse(res, error);
    }
}

const cancelAppointment = async (req, res) => {
    try {

        const { userId, appointmentId } = req.body
        const appointmentData = await appointmentModel.findById(appointmentId)

        if (!appointmentData) {
            return res.json({ success: false, message: 'Appointment not found' })
        }

        // verify appointment user 
        if (appointmentData.userId !== userId) {
            return res.json({ success: false, message: 'Unauthorized action' })
        }
        if (appointmentData.cancelled || appointmentData.isCompleted) {
            return res.json({ success: false, message: 'Appointment cannot be cancelled' })
        }

        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })

        // releasing trainer slot 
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

const razorpayInstance = new razorpay({
    key_id : process.env.RAZORPAY_KEY_ID,
    key_secret : process.env.RAZORPAY_KEY_SECRETE || process.env.RAZORPAY_KEY_SECRET
})

const paymentRazorpay = async (req, res) => {
    try {
        const { userId, appointmentId } = req.body;
        const appointmentData = await appointmentModel.findById(appointmentId);

        if (!appointmentData || appointmentData.cancelled) {
            return res.json({ success: false, message: 'Appointment is cancelled or not found' });
        }
        if (appointmentData.userId !== userId) {
            return res.json({ success: false, message: 'Unauthorized action' });
        }
        if (appointmentData.payment) {
            return res.json({ success: false, message: 'Appointment already paid' });
        }

    //creating optiond for razorpay payment
    const options = {
        amount : appointmentData.amount * 100,
        currency : process.env.CURRENCY,
        receipt : appointmentId
    }

    //creation of order
    const order = await razorpayInstance.orders.create(options);
    res.json({success: true, order});
    } catch (error) {
        sendErrorResponse(res, error)
    }

}

const verifyRazorpay = async (req, res) => {
    try {
        const { userId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.json({ success: false, message: 'Missing payment verification details' })
        }

        const secret = process.env.RAZORPAY_KEY_SECRETE || process.env.RAZORPAY_KEY_SECRET
        const expectedSignature = crypto
            .createHmac('sha256', secret)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex')

        if (expectedSignature !== razorpay_signature) {
            return res.json({ success: false, message: 'Invalid payment signature' })
        }

        const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id)
        if (orderInfo.status === 'paid') {
            const appointment = await appointmentModel.findById(orderInfo.receipt)
            if (!appointment || appointment.userId !== userId) {
                return res.json({ success: false, message: 'Unauthorized payment verification' })
            }
            await appointmentModel.findByIdAndUpdate(orderInfo.receipt, { payment: true })
            res.json({ success: true, message: "Payment Successful" })
        }
        else {
            res.json({ success: false, message: 'Payment Failed' })
        }
    } catch (error) {
        sendErrorResponse(res, error)
    }
}

export { registerUser, loginUser, getProfile, updateProfile, bookAppointment, listAppointment, cancelAppointment, paymentRazorpay, verifyRazorpay };
