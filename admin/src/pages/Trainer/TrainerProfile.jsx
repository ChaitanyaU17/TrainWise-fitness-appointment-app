import { useContext, useEffect, useState } from 'react';
import { TrainerContext } from '../../context/TrainerContext';
import { AppContext } from '../../context/AppContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import { TrainerProfileSkeleton } from '../../components/Shimmer';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const DEFAULT_AVATAR_PREVIEW =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none"><rect width="128" height="128" fill="#F3F4F6"/><circle cx="64" cy="46" r="22" fill="#9CA3AF"/><path d="M24 114c0-22.091 17.909-40 40-40s40 17.909 40 40" fill="#9CA3AF"/></svg>'
    );

const TrainerProfile = () => {
    const { dToken, profileData, isProfileLoading, setProfileData, getProfileData } = useContext(TrainerContext);
    const { currency, backendUrl } = useContext(AppContext);
    const [isEdit, setIsEdit] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [removeImage, setRemoveImage] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (!selectedImage) {
            setPreviewUrl('');
            return;
        }
        const objectUrl = URL.createObjectURL(selectedImage);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedImage]);

    const clearError = (field) => {
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    };

    const validate = () => {
        const newErrors = {};

        const numericFees = Number(profileData.fees);
        if (profileData.fees === '' || profileData.fees === null || profileData.fees === undefined) {
            newErrors.fees = 'Appointment fee is required.';
        } else if (!Number.isFinite(numericFees) || numericFees < 0) {
            newErrors.fees = 'Enter a valid non-negative fee.';
        }

        if (!profileData.about?.trim()) {
            newErrors.about = 'About section is required.';
        } else if (profileData.about.trim().length < 10) {
            newErrors.about = 'Please write at least 10 characters.';
        }

        if (!profileData.address?.line1?.trim()) {
            newErrors.address1 = 'Address line 1 is required.';
        }

        if (selectedImage) {
            if (!selectedImage.type.startsWith('image/')) {
                newErrors.image = 'Only image files are allowed.';
            } else if (selectedImage.size > MAX_IMAGE_SIZE) {
                newErrors.image = 'Image size must be 5 MB or less.';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const updateProfile = async () => {
        if (!validate()) return;

        setIsSaving(true);
        try {
            const formData = new FormData();
            formData.append(
                'address',
                JSON.stringify({
                    line1: profileData.address.line1.trim(),
                    line2: (profileData.address.line2 || '').trim(),
                })
            );
            formData.append('fees', Number(profileData.fees));
            formData.append('about', profileData.about.trim());
            formData.append('available', String(Boolean(profileData.available)));

            if (selectedImage) {
                formData.append('image', selectedImage);
            } else if (removeImage) {
                formData.append('removeImage', 'true');
            }

            const { data } = await axios.post(backendUrl + '/api/trainer/update-profile', formData, { headers: { dToken } });

            if (data.success) {
                toast.success(data.message);
                setIsEdit(false);
                setSelectedImage(null);
                setRemoveImage(false);
                setErrors({});
                getProfileData();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
            console.log(error);
        } finally {
            setIsSaving(false);
        }
    };

    const cancelEdit = () => {
        setIsEdit(false);
        setSelectedImage(null);
        setRemoveImage(false);
        setErrors({});
        getProfileData();
    };

    useEffect(() => {
        if (dToken) {
            getProfileData();
        }
    }, [dToken]);

    if (isProfileLoading && !profileData) {
        return <TrainerProfileSkeleton />;
    }

    if (!profileData) {
        return null;
    }

    const displayedImage = previewUrl || (removeImage ? DEFAULT_AVATAR_PREVIEW : profileData.image);

    return (
        <div className='w-full p-4 sm:p-6'>
            <div className='mb-6'>
                <h1 className='text-xl sm:text-2xl font-semibold text-gray-800'>Trainer Profile</h1>
                <p className='text-sm text-gray-500'>Update your photo, bio, session fees, studio address, and booking availability.</p>
            </div>

            <div className='flex flex-col lg:flex-row gap-6 items-start'>
                <div className='w-full lg:w-72 shrink-0 flex flex-col gap-4'>
                    <div className='bg-white border border-gray-200 rounded-xl p-3'>
                        <div className='relative'>
                            <img
                                className='bg-primary/80 w-full aspect-square object-cover rounded-lg'
                                src={displayedImage}
                                alt={profileData.name}
                            />
                            {isEdit && (
                                <label
                                    htmlFor='trainer-profile-image'
                                    className='absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center text-white text-sm font-medium cursor-pointer opacity-0 hover:opacity-100 transition-opacity'
                                >
                                    Change Photo
                                </label>
                            )}
                        </div>

                        {isEdit && (
                            <div className='mt-3'>
                                <p className='text-[11px] text-gray-500 mb-2'>
                                    Profile Photo <span className='text-gray-400'>(optional)</span>
                                </p>
                                <div className='flex items-center gap-2'>
                                    <label
                                        htmlFor='trainer-profile-image'
                                        className='flex-1 text-center py-1.5 px-3 text-xs font-medium border border-primary text-primary rounded-full cursor-pointer hover:bg-primary hover:text-white transition-colors'
                                    >
                                        Replace Photo
                                    </label>
                                    <button
                                        type='button'
                                        onClick={() => {
                                            setSelectedImage(null);
                                            setRemoveImage(true);
                                            clearError('image');
                                        }}
                                        className='py-1.5 px-3 text-xs font-medium border border-red-200 text-red-500 rounded-full hover:bg-red-500 hover:text-white transition-colors'
                                    >
                                        Remove
                                    </button>
                                    <input
                                        id='trainer-profile-image'
                                        type='file'
                                        accept='image/*'
                                        hidden
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                setSelectedImage(file);
                                                setRemoveImage(false);
                                                clearError('image');
                                            }
                                        }}
                                    />
                                </div>
                                {errors.image && <p className='text-xs text-red-500 mt-1.5'>{errors.image}</p>}
                            </div>
                        )}
                    </div>

                    <div className='bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3'>
                        <div className='flex items-center justify-between'>
                            <span className='text-sm text-gray-500'>Status</span>
                            {isEdit ? (
                                <button
                                    type='button'
                                    onClick={() => setProfileData((prev) => ({ ...prev, available: !prev.available }))}
                                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border transition-colors ${
                                        profileData.available
                                            ? 'bg-green-50 text-green-700 border-green-300'
                                            : 'bg-gray-100 text-gray-600 border-gray-300'
                                    }`}
                                >
                                    <span className={`w-2 h-2 rounded-full ${profileData.available ? 'bg-green-500' : 'bg-gray-400'}`} />
                                    {profileData.available ? 'Available (Click to pause)' : 'Unavailable (Click to enable)'}
                                </button>
                            ) : (
                                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                                    profileData.available
                                        ? 'bg-green-50 text-green-600'
                                        : 'bg-gray-100 text-gray-500'
                                }`}>
                                    <span className={`w-2 h-2 rounded-full ${profileData.available ? 'bg-green-500' : 'bg-gray-400'}`} />
                                    {profileData.available ? 'Available' : 'Unavailable'}
                                </span>
                            )}
                        </div>
                        <div className='flex items-center justify-between text-sm'>
                            <span className='text-gray-500'>Experience</span>
                            <span className='font-medium text-gray-700'>{profileData.experience}</span>
                        </div>
                        <div className='flex items-center justify-between text-sm gap-2'>
                            <span className='text-gray-500'>Speciality</span>
                            <span className='font-medium text-gray-700 text-right'>{profileData.speciality}</span>
                        </div>
                        <p className='text-[11px] text-gray-400 pt-1 border-t'>
                            Speciality, experience, and degree are verified and managed by Admin.
                        </p>
                    </div>
                </div>

                <div className='w-full flex-1 border border-gray-200 rounded-xl p-6 sm:p-8 bg-white'>
                    <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b'>
                        <div>
                            <p className='text-2xl sm:text-3xl font-semibold text-gray-800'>{profileData.name}</p>
                            <div className='flex flex-wrap items-center gap-2 mt-1.5 text-sm text-gray-600'>
                                <p>{profileData.degree} - {profileData.speciality}</p>
                                <span className='py-0.5 px-2.5 border text-xs rounded-full bg-gray-50'>
                                    {profileData.experience}
                                </span>
                            </div>
                        </div>

                        <div className='flex items-center gap-2'>
                            {isEdit ? (
                                <>
                                    <button
                                        onClick={cancelEdit}
                                        disabled={isSaving}
                                        className='px-5 py-2 border border-gray-300 text-gray-600 text-sm rounded-full hover:bg-gray-50 transition-all'
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={updateProfile}
                                        disabled={isSaving}
                                        className='px-6 py-2 bg-primary text-white text-sm rounded-full hover:opacity-90 transition-all disabled:opacity-60'
                                    >
                                        {isSaving ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={() => setIsEdit(true)}
                                    className='px-6 py-2 border border-primary text-primary text-sm rounded-full hover:bg-primary hover:text-white transition-all'
                                >
                                    Edit Profile
                                </button>
                            )}
                        </div>
                    </div>

                    <div className='mt-6'>
                        <p className='text-sm font-medium text-gray-800 mb-2'>
                            About{isEdit && <span className='text-red-500 text-xs'> *</span>}
                        </p>
                        {isEdit ? (
                            <div>
                                <textarea
                                    onChange={(e) => {
                                        setProfileData((prev) => ({ ...prev, about: e.target.value }));
                                        clearError('about');
                                    }}
                                    className={`w-full border rounded-lg focus:outline-primary p-3 text-sm text-gray-700 ${
                                        errors.about ? 'border-red-400' : 'border-gray-300'
                                    }`}
                                    rows={5}
                                    value={profileData.about}
                                />
                                {errors.about && <p className='text-xs text-red-500 mt-1'>{errors.about}</p>}
                            </div>
                        ) : (
                            <p className='text-sm text-gray-600 leading-relaxed'>
                                {profileData.about}
                            </p>
                        )}
                    </div>

                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6 pt-6 border-t'>
                        <div>
                            <p className='text-sm font-medium text-gray-800 mb-1.5'>
                                Appointment Fee{isEdit && <span className='text-red-500 text-xs'> *</span>}
                            </p>
                            {isEdit ? (
                                <div>
                                    <div className='flex items-center gap-2'>
                                        <span className='text-gray-600 font-medium'>{currency}</span>
                                        <input
                                            type='number'
                                            min='0'
                                            className={`border rounded-lg px-3 py-2 text-sm w-full max-w-44 focus:outline-primary ${
                                                errors.fees ? 'border-red-400' : 'border-gray-300'
                                            }`}
                                            onChange={(e) => {
                                                setProfileData((prev) => ({ ...prev, fees: e.target.value }));
                                                clearError('fees');
                                            }}
                                            value={profileData.fees}
                                        />
                                    </div>
                                    {errors.fees && <p className='text-xs text-red-500 mt-1'>{errors.fees}</p>}
                                </div>
                            ) : (
                                <p className='text-lg font-semibold text-gray-800'>
                                    {currency}{profileData.fees}
                                </p>
                            )}
                        </div>

                        <div>
                            <p className='text-sm font-medium text-gray-800 mb-1.5'>Booking Availability</p>
                            <label
                                htmlFor='trainer-available'
                                className={`inline-flex items-center gap-2.5 text-sm text-gray-700 ${isEdit ? 'cursor-pointer' : 'cursor-default'}`}
                            >
                                <input
                                    id='trainer-available'
                                    type='checkbox'
                                    disabled={!isEdit}
                                    className='w-4 h-4 accent-primary'
                                    onChange={() => isEdit && setProfileData((prev) => ({ ...prev, available: !prev.available }))}
                                    checked={profileData.available}
                                />
                                <span>{profileData.available ? 'Accepting new appointments' : 'Paused / Unavailable'}</span>
                            </label>
                        </div>

                        <div className='sm:col-span-2'>
                            <p className='text-sm font-medium text-gray-800 mb-1.5'>
                                Studio / Training Address
                            </p>
                            {isEdit ? (
                                <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                                    <div>
                                        <label className='block text-xs text-gray-500 mb-1'>
                                            Address Line 1 <span className='text-red-500 text-xs'>*</span>
                                        </label>
                                        <input
                                            type='text'
                                            placeholder='Address line 1'
                                            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-primary ${
                                                errors.address1 ? 'border-red-400' : 'border-gray-300'
                                            }`}
                                            onChange={(e) => {
                                                setProfileData((prev) => ({
                                                    ...prev,
                                                    address: { ...prev.address, line1: e.target.value },
                                                }));
                                                clearError('address1');
                                            }}
                                            value={profileData.address?.line1 || ''}
                                        />
                                        {errors.address1 && <p className='text-xs text-red-500 mt-1'>{errors.address1}</p>}
                                    </div>
                                    <div>
                                        <label className='block text-xs text-gray-500 mb-1'>
                                            Address Line 2 <span className='text-gray-400'>(optional)</span>
                                        </label>
                                        <input
                                            type='text'
                                            placeholder='Address line 2'
                                            className='w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-primary'
                                            onChange={(e) =>
                                                setProfileData((prev) => ({
                                                    ...prev,
                                                    address: { ...prev.address, line2: e.target.value },
                                                }))
                                            }
                                            value={profileData.address?.line2 || ''}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <p className='text-sm text-gray-600'>
                                    {profileData.address?.line1}
                                    {profileData.address?.line2 ? <><br />{profileData.address.line2}</> : null}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrainerProfile;
