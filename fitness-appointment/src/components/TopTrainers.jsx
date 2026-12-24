import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import TrainerCard from "./TrainerCard";
import { TrainerGridSkeleton } from "./Shimmer";

const TopTrainers = () => {
  const navigate = useNavigate();
  const { trainers, isTrainersLoading } = useContext(AppContext);

  return (
    <div className="flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10">
      <h1 className="text-3xl font-medium">Top Fitness Trainers to Book</h1>
      <p className="sm:w-1/3 text-center text-sm">
        Explore our carefully curated list of trusted fitness trainers.
      </p>

      {isTrainersLoading ? (
        <TrainerGridSkeleton count={10} />
      ) : (
        <div className="w-full grid grid-cols-auto gap-4 pt-5 gap-y-6 px-3 sm:px-0">
          {trainers.slice(0, 10).map((item) => (
            <TrainerCard key={item._id} trainer={item} />
          ))}
        </div>
      )}
      <button
        onClick={() => {
          navigate("/trainers");
          window.scrollTo(0, 0);
        }}
        className="bg-primary text-[#f97000b5] px-12 py-3 rounded-full mt-10"
      >
        more
      </button>
    </div>
  );
};

export default TopTrainers;
