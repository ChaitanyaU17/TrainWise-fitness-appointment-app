import { useEffect, useRef, useState } from "react";
import { specialityData } from "../assets/assets";
import { Link } from "react-router-dom";

const SpecialityItem = ({ item }) => {
  const imgRef = useRef(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setImgLoaded(true);
    }
  }, [item.image]);

  return (
    <Link
      onClick={() => scrollTo(0, 0)}
      className="flex flex-col items-center text-xs cursor-pointer flex-shrink-0 transform-gpu hover:-translate-y-1 transition-transform duration-200"
      to={`/trainers/${item.speciality}`}
    >
      <div
        className={`w-16 h-16 sm:w-24 sm:h-24 mb-2 rounded-full overflow-hidden ${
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
          src={item.image}
          alt={item.speciality}
        />
      </div>
      <p>{item.speciality}</p>
    </Link>
  );
};

const SpecialityMenu = () => {
  return (
    <div
      id="speciality"
      className="flex flex-col items-center gap-4 py-16 text-gray-800"
    >
      <h1 className="text-3xl font-medium">Find by Speciality</h1>
      <p className="sm:w-1/3 text-sm text-center">
        Explore our diverse range of certified fitness trainers, and easily book
        your personalized training session to meet your fitness goals.
      </p>
      <div className="flex sm:justify-center gap-4 pt-5 w-full overflow-x-auto pb-2">
        {specialityData.map((item) => (
          <SpecialityItem key={item.speciality} item={item} />
        ))}
      </div>
    </div>
  );
};

export default SpecialityMenu;
