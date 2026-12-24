import { useContext, useEffect, useState } from 'react';
import { assets } from "../../assets/assets";
import { AdminContext } from '../../context/AdminContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import PasswordInput from '../../components/PasswordInput';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const AddTrainer = () => {
    const [docImg, setDocImg] = useState(false);
    const [previewUrl, setPreviewUrl] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [experience, setExperience] = useState('1 Year');
    const [fees, setFees] = useState('');
    const [about, setAbout] = useState('');
    const [speciality, setSpeciality] = useState('Evolve yoga');
    const [degree, setDegree] = useState('');
    const [address1, setAddress1] = useState('');
    const [address2, setAddress2] = useState('');
    const [errors, setErrors] = useState({});

    const { backendUrl, aToken } = useContext(AdminContext);

    useEffect(() => {
        if (!docImg) {
            setPreviewUrl('');
            return;
        }
        const objectUrl = URL.createObjectURL(docImg);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [docImg]);

    const clearError = (field) => {
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    };

    const validate = () => {
        const newErrors = {};

        if (!docImg) {
            newErrors.image = 'Trainer photo is required.';
        } else if (!docImg.type.startsWith('image/')) {
            newErrors.image = 'Only image files are allowed.';
        } else if (docImg.size > MAX_IMAGE_SIZE) {
            newErrors.image = 'Image size must be 5 MB or less.';
        }

        if (!name.trim()) newErrors.name = 'Trainer name is required.';
        else if (name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters.';

        if (!email.trim()) newErrors.email = 'Trainer email is required.';
        else if (!EMAIL_REGEX.test(email.trim())) newErrors.email = 'Enter a valid email address.';

        if (!password) newErrors.password = 'Password is required.';
        else if (password.length < 8) newErrors.password = 'Password must be at least 8 characters.';

        const numericFees = Number(fees);
        if (fees === '' || fees === null) newErrors.fees = 'Session fees are required.';
        else if (!Number.isFinite(numericFees) || numericFees < 0) newErrors.fees = 'Enter a valid non-negative fee.';

        if (!degree.trim()) newErrors.degree = 'Certification or degree is required.';
        if (!address1.trim()) newErrors.address1 = 'Address line 1 is required.';

        if (!about.trim()) newErrors.about = 'About section is required.';
        else if (about.trim().length < 10) newErrors.about = 'Please write at least 10 characters.';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const onSubmitHandler = async (event) => {
        event.preventDefault();
        if (!validate()) return;

        setIsSubmitting(true);

        try {
            const formData = new FormData();

            formData.append('image', docImg);
            formData.append('name', name.trim());
            formData.append('email', email.trim());
            formData.append('password', password);
            formData.append('experience', experience);
            formData.append('fees', Number(fees));
            formData.append('about', about.trim());
            formData.append('speciality', speciality);
            formData.append('degree', degree.trim());
            formData.append('address', JSON.stringify({ line1: address1.trim(), line2: address2.trim() }));

            const { data } = await axios.post(backendUrl + '/api/admin/add-trainer', formData, { headers: { aToken } });
            if (data.success) {
                toast.success(data.message);
                setDocImg(false);
                setName('');
                setPassword('');
                setEmail('');
                setAddress1('');
                setAddress2('');
                setDegree('');
                setAbout('');
                setFees('');
                setErrors({});
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
            console.log(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={onSubmitHandler} noValidate className='w-full p-4 sm:p-6'>
            <div className='mb-6'>
                <h1 className='text-xl sm:text-2xl font-semibold text-gray-800'>Add Trainer</h1>
                <p className='text-sm text-gray-500'>Create a new fitness trainer profile for clients to discover and book.</p>
            </div>

            <div className='bg-white px-6 py-6 sm:px-8 sm:py-8 border border-gray-200 rounded-xl w-full'>
                <div className='flex items-center gap-4 mb-8 pb-6 border-b text-gray-600'>
                    <label htmlFor="doc-img" className='cursor-pointer shrink-0'>
                        <img
                            className={`w-20 h-20 object-cover bg-gray-100 rounded-full border transition-colors ${
                                errors.image ? 'border-red-400' : 'border-gray-200 hover:border-primary'
                            }`}
                            src={previewUrl || assets.upload_area}
                            alt=""
                        />
                    </label>
                    <input
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                                setDocImg(file);
                                clearError('image');
                            }
                        }}
                        type="file"
                        accept="image/*"
                        id="doc-img"
                        hidden
                    />
                    <div>
                        <p className='font-medium text-gray-800'>
                            Upload Trainer Photo <span className='text-red-500 text-xs'>*</span>
                        </p>
                        <p className='text-xs text-gray-400 mt-0.5'>Recommended: square portrait image (JPG, PNG, up to 5 MB)</p>
                        {errors.image && <p className='text-xs text-red-500 mt-1'>{errors.image}</p>}
                    </div>
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm text-gray-700'>
                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-1.5'>
                            <label className='font-medium'>
                                Trainer Name <span className='text-red-500 text-xs'>*</span>
                            </label>
                            <input
                                onChange={(e) => { setName(e.target.value); clearError('name'); }}
                                value={name}
                                className={`border rounded-lg px-3.5 py-2.5 focus:outline-primary ${
                                    errors.name ? 'border-red-400' : 'border-gray-300'
                                }`}
                                type="text"
                                placeholder='Full name'
                            />
                            {errors.name && <p className='text-xs text-red-500'>{errors.name}</p>}
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <label className='font-medium'>
                                Trainer Email <span className='text-red-500 text-xs'>*</span>
                            </label>
                            <input
                                onChange={(e) => { setEmail(e.target.value); clearError('email'); }}
                                value={email}
                                className={`border rounded-lg px-3.5 py-2.5 focus:outline-primary ${
                                    errors.email ? 'border-red-400' : 'border-gray-300'
                                }`}
                                type="email"
                                placeholder='trainer@example.com'
                            />
                            {errors.email && <p className='text-xs text-red-500'>{errors.email}</p>}
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <label className='font-medium'>
                                Set Password <span className='text-red-500 text-xs'>*</span>
                            </label>
                            <PasswordInput
                                onChange={(e) => { setPassword(e.target.value); clearError('password'); }}
                                value={password}
                                className={`w-full border rounded-lg px-3.5 py-2.5 focus:outline-primary ${
                                    errors.password ? 'border-red-400' : 'border-gray-300'
                                }`}
                                placeholder='Minimum 8 characters'
                            />
                            {errors.password && <p className='text-xs text-red-500'>{errors.password}</p>}
                        </div>

                        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                            <div className='flex flex-col gap-1.5'>
                                <label className='font-medium'>
                                    Experience <span className='text-red-500 text-xs'>*</span>
                                </label>
                                <select
                                    onChange={(e) => setExperience(e.target.value)}
                                    value={experience}
                                    className='border border-gray-300 rounded-lg px-3 py-2.5 bg-white focus:outline-primary'
                                >
                                    <option value="1 Year">1 Year</option>
                                    <option value="2 Year">2 Years</option>
                                    <option value="3 Year">3 Years</option>
                                    <option value="4 Year">4 Years</option>
                                    <option value="5 Year">5 Years</option>
                                    <option value="6 Year">6 Years</option>
                                    <option value="7 Year">7 Years</option>
                                    <option value="8 Year">8 Years</option>
                                    <option value="9 Year">9 Years</option>
                                    <option value="10 Year">10 Years</option>
                                </select>
                            </div>

                            <div className='flex flex-col gap-1.5'>
                                <label className='font-medium'>
                                    Session Fees <span className='text-red-500 text-xs'>*</span>
                                </label>
                                <input
                                    onChange={(e) => { setFees(e.target.value); clearError('fees'); }}
                                    value={fees}
                                    min="0"
                                    className={`border rounded-lg px-3.5 py-2.5 focus:outline-primary ${
                                        errors.fees ? 'border-red-400' : 'border-gray-300'
                                    }`}
                                    type="number"
                                    placeholder='e.g. 500'
                                />
                                {errors.fees && <p className='text-xs text-red-500'>{errors.fees}</p>}
                            </div>
                        </div>
                    </div>

                    <div className='flex flex-col gap-4'>
                        <div className='flex flex-col gap-1.5'>
                            <label className='font-medium'>
                                Speciality <span className='text-red-500 text-xs'>*</span>
                            </label>
                            <select
                                onChange={(e) => setSpeciality(e.target.value)}
                                value={speciality}
                                className='border border-gray-300 rounded-lg px-3 py-2.5 bg-white focus:outline-primary'
                            >
                                <option value="Evolve yoga">Evolve yoga</option>
                                <option value="Strength +">Strength +</option>
                                <option value="Dance fitness">Dance fitness</option>
                                <option value="Cardio HIIT">Cardio HIIT</option>
                                <option value="Cycling boost">Cycling boost</option>
                                <option value="Boxing endurance">Boxing endurance</option>
                            </select>
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <label className='font-medium'>
                                Certification / Degree <span className='text-red-500 text-xs'>*</span>
                            </label>
                            <input
                                onChange={(e) => { setDegree(e.target.value); clearError('degree'); }}
                                value={degree}
                                className={`border rounded-lg px-3.5 py-2.5 focus:outline-primary ${
                                    errors.degree ? 'border-red-400' : 'border-gray-300'
                                }`}
                                type="text"
                                placeholder='e.g. ACE Certified Personal Trainer'
                            />
                            {errors.degree && <p className='text-xs text-red-500'>{errors.degree}</p>}
                        </div>

                        <div className='flex flex-col gap-1.5'>
                            <label className='font-medium'>
                                Address Line 1 <span className='text-red-500 text-xs'>*</span>
                            </label>
                            <input
                                onChange={(e) => { setAddress1(e.target.value); clearError('address1'); }}
                                value={address1}
                                className={`border rounded-lg px-3.5 py-2.5 focus:outline-primary ${
                                    errors.address1 ? 'border-red-400' : 'border-gray-300'
                                }`}
                                type="text"
                                placeholder='Street address, studio name'
                            />
                            {errors.address1 && <p className='text-xs text-red-500'>{errors.address1}</p>}

                            <label className='font-medium mt-2'>
                                Address Line 2 <span className='text-gray-400 font-normal'>(optional)</span>
                            </label>
                            <input
                                onChange={(e) => setAddress2(e.target.value)}
                                value={address2}
                                className='border border-gray-300 rounded-lg px-3.5 py-2.5 focus:outline-primary'
                                type="text"
                                placeholder='Landmark, city, zip'
                            />
                        </div>
                    </div>
                </div>

                <div className='mt-6 text-sm text-gray-700'>
                    <label className='font-medium block mb-1.5'>
                        About Trainer <span className='text-red-500 text-xs'>*</span>
                    </label>
                    <textarea
                        onChange={(e) => { setAbout(e.target.value); clearError('about'); }}
                        value={about}
                        className={`w-full px-3.5 py-2.5 border rounded-lg focus:outline-primary ${
                            errors.about ? 'border-red-400' : 'border-gray-300'
                        }`}
                        rows={4}
                        placeholder='Write about trainer experience, coaching style, and specialties...'
                    />
                    {errors.about && <p className='text-xs text-red-500 mt-1'>{errors.about}</p>}
                </div>

                <div className='mt-6 flex justify-end'>
                    <button
                        type='submit'
                        disabled={isSubmitting}
                        className='w-full sm:w-auto bg-primary px-10 py-3 text-white text-sm font-medium rounded-full hover:opacity-90 transition-all disabled:opacity-60'
                    >
                        {isSubmitting ? 'Adding Trainer...' : 'Add Trainer'}
                    </button>
                </div>
            </div>
        </form>
    );
};

export default AddTrainer;
