import { useState, useContext, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import axios from "axios";
import { toast } from "react-toastify";
import { ProfileSkeleton } from "../components/Shimmer";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const MyProfile = () => {
  const { userData, setUserData, token, backendUrl, isProfileLoading, loadUserProfileData } =
    useContext(AppContext);
  const [isEdit, setIsEdit] = useState(false);
  const [image, setImage] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!image) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const validateProfile = () => {
    const newErrors = {};
    const trimmedName = (userData.name || "").trim();
    const digitsOnlyPhone = (userData.phone || "").replace(/\D/g, "");

    if (!trimmedName) newErrors.name = "Name is required.";
    else if (trimmedName.length < 2) newErrors.name = "Name must be at least 2 characters.";

    if (!userData.phone || !digitsOnlyPhone) {
      newErrors.phone = "Phone number is required.";
    } else if (digitsOnlyPhone.length < 7 || digitsOnlyPhone.length > 15) {
      newErrors.phone = "Enter a valid phone number (7–15 digits).";
    }

    if (!userData.gender || userData.gender === "Not Selected") {
      newErrors.gender = "Please select a gender.";
    }

    if (!userData.dob || userData.dob === "Not Selected") {
      newErrors.dob = "Birthday is required.";
    } else {
      const dobDate = new Date(userData.dob);
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (isNaN(dobDate.getTime()) || dobDate > today) {
        newErrors.dob = "Enter a valid date of birth.";
      }
    }

    if (image) {
      if (!image.type.startsWith("image/")) {
        newErrors.image = "Only image files are allowed.";
      } else if (image.size > MAX_IMAGE_SIZE) {
        newErrors.image = "Image size must be 5 MB or less.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const updateUserProfileData = async () => {
    if (!validateProfile()) return;

    setIsSaving(true);
    try {
      const formData = new FormData();

      formData.append("name", userData.name.trim());
      formData.append("phone", userData.phone.trim());
      formData.append("address", JSON.stringify(userData.address || { line1: "", line2: "" }));
      formData.append("dob", userData.dob);
      formData.append("gender", userData.gender);

      image && formData.append("image", image);

      const { data } = await axios.post(
        backendUrl + "/api/user/update-profile",
        formData,
        { headers: { token } }
      );

      if (data.success) {
        toast.success(data.message);
        await loadUserProfileData();
        setIsEdit(false);
        setImage(false);
        setErrors({});
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "An error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEdit(false);
    setImage(false);
    setErrors({});
    loadUserProfileData();
  };

  if (isProfileLoading || !userData) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="max-w-lg flex flex-col gap-2 text-sm py-4">
      {isEdit ? (
        <div>
          <label htmlFor="image" className="inline-block relative cursor-pointer">
            <img
              className="w-36 h-36 object-cover rounded opacity-80 border border-gray-200"
              src={previewUrl || userData.image}
              alt=""
            />
            {!image && (
              <img
                className="w-10 absolute bottom-12 right-12"
                src={assets.upload_icon}
                alt=""
              />
            )}
          </label>
          <p className="text-xs text-gray-500 mt-1">
            Profile Photo <span className="text-gray-400">(optional)</span>
          </p>
          <input
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setImage(file);
                if (errors.image) setErrors((prev) => ({ ...prev, image: "" }));
              }
            }}
            type="file"
            accept="image/*"
            id="image"
            hidden
          />
          {errors.image && <p className="text-xs text-red-500 mt-1">{errors.image}</p>}
        </div>
      ) : (
        <img className="w-36 h-36 object-cover rounded" src={userData.image} alt="" />
      )}

      {isEdit ? (
        <div className="mt-4">
          <label className="block text-xs text-gray-600 mb-1">
            Full Name <span className="text-red-500 text-xs">*</span>
          </label>
          <input
            type="text"
            value={userData.name}
            className={`bg-gray-50 text-2xl font-medium w-full max-w-xs border rounded px-2 py-1 focus:outline-primary ${
              errors.name ? "border-red-400" : "border-gray-300"
            }`}
            onChange={(e) => {
              setUserData((prev) => ({ ...prev, name: e.target.value }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
            }}
          />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
        </div>
      ) : (
        <p className="font-medium text-3xl text-neutral-800 mt-4">
          {userData.name}
        </p>
      )}

      <hr className="bg-zinc-400 h-[1px] border-none my-2" />
      <div>
        <p className="text-neutral-500 underline mt-3">CONTACT INFORMATION</p>
        <div className="grid grid-cols-[1fr_3fr] gap-y-3 mt-3 text-neutral-700 items-start">
          <p className="font-medium">Email id:</p>
          <p className="text-blue-500">{userData.email}</p>

          <p className="font-medium">
            Phone{isEdit && <span className="text-red-500 text-xs"> *</span>}:
          </p>
          {isEdit ? (
            <div>
              <input
                type="tel"
                value={userData.phone}
                className={`bg-gray-50 w-full max-w-52 border rounded px-2 py-1 focus:outline-primary ${
                  errors.phone ? "border-red-400" : "border-gray-300"
                }`}
                onChange={(e) => {
                  setUserData((prev) => ({ ...prev, phone: e.target.value }));
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                }}
              />
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
            </div>
          ) : (
            <p className="text-blue-400">{userData.phone}</p>
          )}

          <p className="font-medium">
            Address{isEdit && <span className="text-gray-400 font-normal text-xs"> (optional)</span>}:
          </p>
          {isEdit ? (
            <div className="flex flex-col gap-1.5">
              <input
                className="bg-gray-50 border border-gray-300 rounded px-2 py-1 max-w-64 focus:outline-primary"
                placeholder="Address line 1"
                onChange={(e) =>
                  setUserData((prev) => ({
                    ...prev,
                    address: { ...prev.address, line1: e.target.value },
                  }))
                }
                value={userData.address?.line1 || ""}
                type="text"
              />
              <input
                className="bg-gray-50 border border-gray-300 rounded px-2 py-1 max-w-64 focus:outline-primary"
                placeholder="Address line 2"
                onChange={(e) =>
                  setUserData((prev) => ({
                    ...prev,
                    address: { ...prev.address, line2: e.target.value },
                  }))
                }
                value={userData.address?.line2 || ""}
                type="text"
              />
            </div>
          ) : (
            <p className="text-gray-500">
              {userData.address?.line1}
              {userData.address?.line2 ? (
                <>
                  <br />
                  {userData.address.line2}
                </>
              ) : null}
            </p>
          )}
        </div>
      </div>

      <div>
        <p className="text-neutral-500 underline mt-3">BASIC INFORMATION</p>
        <div className="grid grid-cols-[1fr_3fr] gap-y-3 mt-3 text-neutral-700 items-start">
          <p className="font-medium">
            Gender{isEdit && <span className="text-red-500 text-xs"> *</span>}:
          </p>
          {isEdit ? (
            <div>
              <select
                className={`max-w-40 bg-gray-50 border rounded px-2 py-1 focus:outline-primary ${
                  errors.gender ? "border-red-400" : "border-gray-300"
                }`}
                onChange={(e) => {
                  setUserData((prev) => ({ ...prev, gender: e.target.value }));
                  if (errors.gender) setErrors((prev) => ({ ...prev, gender: "" }));
                }}
                value={userData.gender}
              >
                <option value="Not Selected">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && <p className="text-xs text-red-500 mt-1">{errors.gender}</p>}
            </div>
          ) : (
            <p className="text-gray-400">{userData.gender}</p>
          )}

          <p className="font-medium">
            Birthday{isEdit && <span className="text-red-500 text-xs"> *</span>}:
          </p>
          {isEdit ? (
            <div>
              <input
                className={`max-w-40 bg-gray-50 border rounded px-2 py-1 focus:outline-primary ${
                  errors.dob ? "border-red-400" : "border-gray-300"
                }`}
                type="date"
                max={new Date().toISOString().split("T")[0]}
                onChange={(e) => {
                  setUserData((prev) => ({ ...prev, dob: e.target.value }));
                  if (errors.dob) setErrors((prev) => ({ ...prev, dob: "" }));
                }}
                value={userData.dob === "Not Selected" ? "" : userData.dob}
              />
              {errors.dob && <p className="text-xs text-red-500 mt-1">{errors.dob}</p>}
            </div>
          ) : (
            <p className="text-gray-400">{userData.dob}</p>
          )}
        </div>
      </div>

      <div className="mt-8 flex items-center gap-3">
        {isEdit ? (
          <>
            <button
              disabled={isSaving}
              className="border border-primary px-8 py-2 rounded-full bg-primary text-white hover:opacity-90 transition-all disabled:opacity-60"
              onClick={updateUserProfileData}
            >
              {isSaving ? "Saving..." : "Save Information"}
            </button>
            <button
              disabled={isSaving}
              className="border border-gray-300 px-6 py-2 rounded-full text-gray-600 hover:bg-gray-50 transition-all"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            className="border border-primary px-8 py-2 rounded-full hover:bg-primary hover:text-[#f97000] transition-all"
            onClick={() => setIsEdit(true)}
          >
            Edit
          </button>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
