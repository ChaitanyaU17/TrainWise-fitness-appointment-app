import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { optimizeImageUrl } from "../utils/imageUtils";

const TrainerCard = ({ trainer }) => {
  const navigate = useNavigate();
  const imgRef = useRef(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  const optimizedSrc = optimizeImageUrl(trainer.image, 500);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setImgLoaded(true);
    }
  }, [optimizedSrc]);

  return (
    <div
      onClick={() => {
        navigate(`/appointment/${trainer._id}`);
        window.scrollTo(0, 0);
      }}
      className="border border-blue-200 rounded-xl overflow-hidden cursor-pointer bg-white transform-gpu hover:-translate-y-1 hover:shadow-md transition-[transform,box-shadow] duration-200"
    >
      <div
        className={`h-[201px] w-full overflow-hidden relative ${
          imgLoaded ? "bg-blue-50" : "shimmer-bg"
        }`}
      >
        <img
          ref={imgRef}
          loading="lazy"
          decoding="async"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          }`}
          src={optimizedSrc}
          alt={trainer.name}
        />
      </div>
      <div className="p-4">
        <div
          className={`flex items-center gap-2 text-sm text-center ${
            trainer.available ? "text-green-500" : "text-gray-500"
          }`}
        >
          <p
            className={`w-2 h-2 ${
              trainer.available ? "bg-green-500" : "bg-gray-500"
            } rounded-full`}
          ></p>
          <p>{trainer.available ? "Available" : "Not Available"}</p>
        </div>
        <p className="text-gray-900 text-lg font-medium">{trainer.name}</p>
        <p className="text-gray-600 text-sm">{trainer.speciality}</p>
      </div>
    </div>
  );
};

export default TrainerCard;
