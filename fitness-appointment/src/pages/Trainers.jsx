import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { specialityData } from "../assets/assets";
import TrainerCard from "../components/TrainerCard";
import { TrainerGridSkeleton } from "../components/Shimmer";

const Trainers = () => {
  const navigate = useNavigate();
  const { speciality } = useParams();
  const [filterTrainers, setFilterTrainers] = useState([]);
  const [showFilter, setShowFilter] = useState(false);
  const { trainers, isTrainersLoading } = useContext(AppContext);

  useEffect(() => {
    if (speciality) {
      setFilterTrainers(
        trainers.filter((trainer) => trainer.speciality === speciality)
      );
    } else {
      setFilterTrainers(trainers);
    }
  }, [trainers, speciality]);

  return (
    <div className="text-gray-600">
      <p>Browse through the fitness trainers specialist.</p>
      <div className="flex flex-col sm:flex-row items-start gap-5 mt-5">
        <button
          className={`py-1 px-3 border rounded text-sm transition-all sm:hidden ${
            showFilter ? "bg-primary text-white" : ""
          }`}
          onClick={() => setShowFilter((prev) => !prev)}
        >
          Filters
        </button>
        <div
          className={`flex-col gap-4 text-sm text-gray-600 ${
            showFilter ? "flex" : "hidden sm:flex"
          }`}
        >
          {specialityData.map((item) => (
            <p
              key={item.speciality}
              onClick={() =>
                speciality === item.speciality
                  ? navigate("/trainers")
                  : navigate(`/trainers/${item.speciality}`)
              }
              className={`w-[94vw] sm:w-auto pl-3 py-1.5 pr-16 border border-gray-300 rounded transition-all cursor-pointer ${
                speciality === item.speciality
                  ? "bg-[#f97000b5] text-black"
                  : ""
              }`}
            >
              {item.speciality}
            </p>
          ))}
        </div>
        {isTrainersLoading ? (
          <TrainerGridSkeleton count={8} className="pt-0 px-0" />
        ) : filterTrainers.length === 0 ? (
          <p className="text-gray-500 text-sm py-8">
            No trainers found{speciality ? ` for ${speciality}` : ""}.
          </p>
        ) : (
          <div className="w-full grid grid-cols-auto gap-4 gap-y-6">
            {filterTrainers.map((item) => (
              <TrainerCard key={item._id} trainer={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Trainers;
