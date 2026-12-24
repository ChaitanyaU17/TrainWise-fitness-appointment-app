import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import TrainerCard from "./TrainerCard";
import { TrainerGridSkeleton } from "./Shimmer";

const RelatedTrainers = ({ trainerId, speciality }) => {
  const navigate = useNavigate();
  const { trainers, isTrainersLoading } = useContext(AppContext);
  const [relTrainers, setRelTrainers] = useState([]);

  useEffect(() => {
    if (trainers.length > 0 && speciality) {
      const trainersData = trainers.filter(
        (trainer) =>
          trainer.speciality === speciality && trainer._id !== trainerId
      );
      setRelTrainers(trainersData);
    }
  }, [trainers, speciality, trainerId]);

  return (
    <div className="flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10">
      <h1 className="text-3xl font-medium">Related Trainers</h1>

      {isTrainersLoading ? (
        <TrainerGridSkeleton count={5} />
      ) : (
        <div className="w-full grid grid-cols-auto gap-4 pt-5 gap-y-6 px-3 sm:px-0">
          {relTrainers.slice(0, 5).map((item) => (
            <TrainerCard key={item._id} trainer={item} />
          ))}
        </div>
      )}
      <button
        onClick={() => {
          navigate("/trainers");
          window.scrollTo(0, 0);
        }}
        className="bg-blue-50 text-gray-600 px-12 py-3 rounded-full mt-10"
      >
        More
      </button>
    </div>
  );
};

export default RelatedTrainers;
