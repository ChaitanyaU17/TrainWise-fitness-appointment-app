import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminContext } from "../../context/AdminContext";
import { AppContext } from "../../context/AppContext";
import { TrainerCardsSkeleton } from "../../components/Shimmer";
import { optimizeImageUrl } from "../../utils/imageUtils";

const DEFAULT_AVATAR_PREVIEW =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none"><rect width="128" height="128" fill="#F3F4F6"/><circle cx="64" cy="46" r="22" fill="#9CA3AF"/><path d="M24 114c0-22.091 17.909-40 40-40s40 17.909 40 40" fill="#9CA3AF"/></svg>'
  );

const AdminTrainerCard = ({ item, currency, onToggleAvailability, onEdit, onDelete }) => {
  const imgRef = useRef(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const optimizedSrc = optimizeImageUrl(item.image, 500);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setImgLoaded(true);
    }
  }, [optimizedSrc]);

  return (
    <div className="bg-white border border-indigo-200 rounded-xl overflow-hidden flex flex-col justify-between transform-gpu hover:shadow-md transition-shadow duration-200">
      <div>
        <div
          className={`aspect-[4/3] w-full overflow-hidden ${
            imgLoaded ? "bg-gray-100" : "shimmer-bg"
          }`}
        >
          <img
            ref={imgRef}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgLoaded(true)}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
            src={optimizedSrc}
            alt={item.name}
          />
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-neutral-800 text-lg font-medium leading-snug">
              {item.name}
            </p>
            <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full shrink-0">
              {currency}
              {item.fees}
            </span>
          </div>
          <p className="text-zinc-500 text-sm mt-0.5">{item.speciality}</p>
        </div>
      </div>

      <div className="px-4 pb-4 pt-2 border-t flex flex-wrap items-center justify-between gap-2 text-sm">
        <label className="flex items-center gap-1.5 cursor-pointer select-none text-gray-700">
          <input
            onChange={() => onToggleAvailability(item._id)}
            type="checkbox"
            checked={item.available}
            className="accent-primary cursor-pointer"
          />
          <span>Available</span>
        </label>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="text-xs font-medium text-primary border border-primary/40 px-2.5 py-1 rounded-full hover:bg-primary hover:text-white transition-colors"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="text-xs font-medium text-red-500 border border-red-200 px-2.5 py-1 rounded-full hover:bg-red-500 hover:text-white transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const TrainersList = () => {
  const {
    trainers,
    isTrainersLoading,
    aToken,
    getAllTrainers,
    changeAvailability,
    deleteTrainer,
    updateTrainer,
  } = useContext(AdminContext);
  const { currency } = useContext(AppContext);
  const navigate = useNavigate();

  const [specialityFilter, setSpecialityFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [trainerToDelete, setTrainerToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [editingTrainer, setEditingTrainer] = useState(null);
  const [editImage, setEditImage] = useState(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState("");
  const [removeEditImage, setRemoveEditImage] = useState(false);
  const [editErrors, setEditErrors] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (aToken) {
      getAllTrainers();
    }
  }, [aToken]);

  useEffect(() => {
    if (!editImage) {
      setEditPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(editImage);
    setEditPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [editImage]);

  const specialities = [
    "All",
    "Evolve yoga",
    "Strength +",
    "Dance fitness",
    "Cardio HIIT",
    "Cycling boost",
    "Boxing endurance",
  ];

  const experienceOptions = [
    "1 Year",
    "2 Year",
    "3 Year",
    "4 Year",
    "5 Year",
    "6 Year",
    "7 Year",
    "8 Year",
    "9 Year",
    "10 Year",
  ];

  const filteredTrainers = trainers.filter((item) => {
    const matchesSpeciality =
      specialityFilter === "All" || item.speciality === specialityFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.name?.toLowerCase().includes(query) ||
      item.speciality?.toLowerCase().includes(query);
    return matchesSpeciality && matchesSearch;
  });

  const handleConfirmDelete = async () => {
    if (!trainerToDelete) return;
    setIsDeleting(true);
    const ok = await deleteTrainer(trainerToDelete._id);
    setIsDeleting(false);
    if (ok) {
      setTrainerToDelete(null);
    }
  };

  const openEditModal = (trainer) => {
    setEditingTrainer({
      ...trainer,
      address: {
        line1: trainer.address?.line1 || "",
        line2: trainer.address?.line2 || "",
      },
    });
    setEditImage(null);
    setRemoveEditImage(false);
    setEditErrors({});
  };

  const validateEdit = () => {
    const errs = {};
    if (!editingTrainer.name?.trim()) errs.name = "Name is required.";
    else if (editingTrainer.name.trim().length < 2) errs.name = "Name must be at least 2 characters.";

    if (!editingTrainer.degree?.trim()) errs.degree = "Degree/certification is required.";

    const numericFees = Number(editingTrainer.fees);
    if (editingTrainer.fees === "" || editingTrainer.fees === null || editingTrainer.fees === undefined) {
      errs.fees = "Fees are required.";
    } else if (!Number.isFinite(numericFees) || numericFees < 0) {
      errs.fees = "Enter valid non-negative fees.";
    }

    if (!editingTrainer.address?.line1?.trim()) errs.address1 = "Address line 1 is required.";

    if (!editingTrainer.about?.trim()) errs.about = "About section is required.";
    else if (editingTrainer.about.trim().length < 10) errs.about = "Write at least 10 characters.";

    if (editImage) {
      if (!editImage.type.startsWith("image/")) errs.image = "Only image files are allowed.";
      else if (editImage.size > MAX_IMAGE_SIZE) errs.image = "Image size must be 5 MB or less.";
    }

    setEditErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingTrainer || !validateEdit()) return;
    setIsUpdating(true);

    const formData = new FormData();
    formData.append("trainerId", editingTrainer._id);
    formData.append("name", editingTrainer.name.trim());
    formData.append("speciality", editingTrainer.speciality);
    formData.append("degree", editingTrainer.degree.trim());
    formData.append("experience", editingTrainer.experience);
    formData.append("fees", Number(editingTrainer.fees));
    formData.append("about", editingTrainer.about.trim());
    formData.append("available", String(Boolean(editingTrainer.available)));
    formData.append(
      "address",
      JSON.stringify({
        line1: editingTrainer.address.line1.trim(),
        line2: (editingTrainer.address.line2 || "").trim(),
      })
    );

    if (editImage) {
      formData.append("image", editImage);
    } else if (removeEditImage) {
      formData.append("removeImage", "true");
    }

    const ok = await updateTrainer(formData);
    setIsUpdating(false);
    if (ok) {
      setEditingTrainer(null);
      setEditImage(null);
      setRemoveEditImage(false);
      setEditErrors({});
    }
  };

  return (
    <div className="w-full p-4 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">
            All Trainers
          </h1>
          <p className="text-sm text-gray-500">
            Edit trainer speciality & details, toggle availability, or remove trainers.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trainer..."
            className="border border-gray-200 bg-white rounded-full px-4 py-2 text-sm focus:outline-primary w-full sm:w-52"
          />
          <select
            value={specialityFilter}
            onChange={(e) => setSpecialityFilter(e.target.value)}
            className="border border-gray-200 bg-white rounded-full px-4 py-2 text-sm focus:outline-primary"
          >
            {specialities.map((spec) => (
              <option key={spec} value={spec}>
                {spec === "All" ? "All Specialities" : spec}
              </option>
            ))}
          </select>
          <button
            onClick={() => navigate("/add-trainer")}
            className="px-5 py-2 text-sm bg-primary text-white rounded-full hover:opacity-90 transition-all shrink-0"
          >
            Add Trainer
          </button>
        </div>
      </div>

      {isTrainersLoading && trainers.length === 0 ? (
        <TrainerCardsSkeleton count={8} />
      ) : filteredTrainers.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl flex flex-col items-center justify-center py-16 px-4 text-center min-h-[45vh]">
          <p className="text-base font-medium text-gray-700">
            {trainers.length === 0
              ? "No Trainers Added Yet"
              : "No Matching Trainers"}
          </p>
          <p className="text-sm text-gray-400 mt-1 max-w-sm">
            {trainers.length === 0
              ? "Add your first fitness trainer so clients can start booking sessions."
              : "Try adjusting your search or speciality filter."}
          </p>
          {trainers.length === 0 && (
            <button
              onClick={() => navigate("/add-trainer")}
              className="mt-4 px-6 py-2 text-sm bg-primary text-white rounded-full hover:opacity-90 transition-all"
            >
              Add Trainer
            </button>
          )}
        </div>
      ) : (
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredTrainers.map((item) => (
            <AdminTrainerCard
              key={item._id}
              item={item}
              currency={currency}
              onToggleAvailability={changeAvailability}
              onEdit={openEditModal}
              onDelete={setTrainerToDelete}
            />
          ))}
        </div>
      )}

      {editingTrainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveEdit}
            noValidate
            className="bg-white rounded-xl border border-gray-200 max-w-2xl w-full p-6 shadow-xl my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-4 border-b">
              <h2 className="text-lg font-semibold text-gray-800">
                Edit Trainer Details
              </h2>
              <button
                type="button"
                onClick={() => setEditingTrainer(null)}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 my-5 pb-5 border-b">
              <img
                src={
                  editPreviewUrl ||
                  (removeEditImage ? DEFAULT_AVATAR_PREVIEW : editingTrainer.image)
                }
                alt={editingTrainer.name}
                className="w-20 h-20 rounded-full object-cover border bg-gray-100"
              />
              <div>
                <p className="text-xs font-medium text-gray-700 mb-2">
                  Trainer Photo <span className="text-gray-400 font-normal">(optional)</span>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="admin-edit-trainer-img"
                    className="px-4 py-1.5 text-xs font-medium border border-primary text-primary rounded-full cursor-pointer hover:bg-primary hover:text-white transition-colors"
                  >
                    Replace Photo
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEditImage(null);
                      setRemoveEditImage(true);
                      setEditErrors((prev) => ({ ...prev, image: "" }));
                    }}
                    className="px-4 py-1.5 text-xs font-medium border border-red-200 text-red-500 rounded-full hover:bg-red-500 hover:text-white transition-colors"
                  >
                    Remove Photo
                  </button>
                  <input
                    id="admin-edit-trainer-img"
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setEditImage(file);
                        setRemoveEditImage(false);
                        setEditErrors((prev) => ({ ...prev, image: "" }));
                      }
                    }}
                  />
                </div>
                {editErrors.image && (
                  <p className="text-xs text-red-500 mt-1">{editErrors.image}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
              <div className="flex flex-col gap-1">
                <label className="font-medium">
                  Name <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={editingTrainer.name}
                  onChange={(e) => {
                    setEditingTrainer((prev) => ({ ...prev, name: e.target.value }));
                    if (editErrors.name) setEditErrors((prev) => ({ ...prev, name: "" }));
                  }}
                  className={`border rounded-lg px-3 py-2 focus:outline-primary ${
                    editErrors.name ? "border-red-400" : "border-gray-300"
                  }`}
                />
                {editErrors.name && <p className="text-xs text-red-500">{editErrors.name}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">
                  Speciality <span className="text-red-500 text-xs">*</span>
                </label>
                <select
                  value={editingTrainer.speciality}
                  onChange={(e) =>
                    setEditingTrainer((prev) => ({
                      ...prev,
                      speciality: e.target.value,
                    }))
                  }
                  className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-primary"
                >
                  {specialities
                    .filter((s) => s !== "All")
                    .map((spec) => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">
                  Degree / Certification <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={editingTrainer.degree}
                  onChange={(e) => {
                    setEditingTrainer((prev) => ({ ...prev, degree: e.target.value }));
                    if (editErrors.degree) setEditErrors((prev) => ({ ...prev, degree: "" }));
                  }}
                  className={`border rounded-lg px-3 py-2 focus:outline-primary ${
                    editErrors.degree ? "border-red-400" : "border-gray-300"
                  }`}
                />
                {editErrors.degree && <p className="text-xs text-red-500">{editErrors.degree}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">
                  Experience <span className="text-red-500 text-xs">*</span>
                </label>
                <select
                  value={editingTrainer.experience}
                  onChange={(e) =>
                    setEditingTrainer((prev) => ({
                      ...prev,
                      experience: e.target.value,
                    }))
                  }
                  className="border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-primary"
                >
                  {experienceOptions.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp === "1 Year" ? "1 Year" : `${exp}s`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">
                  Fees ({currency}) <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={editingTrainer.fees}
                  onChange={(e) => {
                    setEditingTrainer((prev) => ({ ...prev, fees: e.target.value }));
                    if (editErrors.fees) setEditErrors((prev) => ({ ...prev, fees: "" }));
                  }}
                  className={`border rounded-lg px-3 py-2 focus:outline-primary ${
                    editErrors.fees ? "border-red-400" : "border-gray-300"
                  }`}
                />
                {editErrors.fees && <p className="text-xs text-red-500">{editErrors.fees}</p>}
              </div>

              <div className="flex flex-col gap-1 justify-center">
                <label className="font-medium">Availability</label>
                <label className="inline-flex items-center gap-2 cursor-pointer mt-1">
                  <input
                    type="checkbox"
                    checked={editingTrainer.available}
                    onChange={(e) =>
                      setEditingTrainer((prev) => ({
                        ...prev,
                        available: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-primary"
                  />
                  <span>
                    {editingTrainer.available ? "Available" : "Unavailable"}
                  </span>
                </label>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">
                  Address Line 1 <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={editingTrainer.address.line1}
                  onChange={(e) => {
                    setEditingTrainer((prev) => ({
                      ...prev,
                      address: { ...prev.address, line1: e.target.value },
                    }));
                    if (editErrors.address1) setEditErrors((prev) => ({ ...prev, address1: "" }));
                  }}
                  className={`border rounded-lg px-3 py-2 focus:outline-primary ${
                    editErrors.address1 ? "border-red-400" : "border-gray-300"
                  }`}
                />
                {editErrors.address1 && <p className="text-xs text-red-500">{editErrors.address1}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">
                  Address Line 2 <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={editingTrainer.address.line2}
                  onChange={(e) =>
                    setEditingTrainer((prev) => ({
                      ...prev,
                      address: { ...prev.address, line2: e.target.value },
                    }))
                  }
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-primary"
                />
              </div>

              <div className="sm:col-span-2 flex flex-col gap-1">
                <label className="font-medium">
                  About <span className="text-red-500 text-xs">*</span>
                </label>
                <textarea
                  rows={3}
                  value={editingTrainer.about}
                  onChange={(e) => {
                    setEditingTrainer((prev) => ({
                      ...prev,
                      about: e.target.value,
                    }));
                    if (editErrors.about) setEditErrors((prev) => ({ ...prev, about: "" }));
                  }}
                  className={`border rounded-lg px-3 py-2 focus:outline-primary ${
                    editErrors.about ? "border-red-400" : "border-gray-300"
                  }`}
                />
                {editErrors.about && <p className="text-xs text-red-500">{editErrors.about}</p>}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 mt-6 pt-4 border-t">
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => setEditingTrainer(null)}
                className="px-4 py-2 text-sm border border-gray-300 text-gray-600 rounded-full hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="px-6 py-2 text-sm bg-primary text-white rounded-full hover:opacity-90 disabled:opacity-60"
              >
                {isUpdating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {trainerToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-gray-200 max-w-md w-full p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-gray-800">
              Delete Trainer?
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Are you sure you want to remove{" "}
              <span className="font-semibold text-gray-800">
                {trainerToDelete.name}
              </span>
              ? Any active upcoming appointments with this trainer will be marked
              cancelled.
            </p>
            <div className="flex items-center justify-end gap-2.5 mt-6">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setTrainerToDelete(null)}
                className="px-4 py-2 text-sm border border-gray-300 text-gray-600 rounded-full hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2 text-sm bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete Trainer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainersList;
