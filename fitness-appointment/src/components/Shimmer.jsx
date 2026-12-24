export const TrainerCardSkeleton = () => (
  <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
    <div className="h-[201px] w-full shimmer-bg" />
    <div className="p-4 flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <div className="w-2.5 h-2.5 rounded-full shimmer-bg" />
        <div className="h-3.5 w-20 rounded shimmer-bg" />
      </div>
      <div className="h-5 w-3/4 rounded shimmer-bg" />
      <div className="h-3.5 w-1/2 rounded shimmer-bg" />
    </div>
  </div>
);

export const TrainerGridSkeleton = ({ count = 10, className = "" }) => (
  <div
    className={`w-full grid grid-cols-auto gap-4 pt-5 gap-y-6 px-3 sm:px-0 ${className}`}
  >
    {Array.from({ length: count }).map((_, idx) => (
      <TrainerCardSkeleton key={idx} />
    ))}
  </div>
);

export const BannerSkeleton = () => (
  <div className="flex bg-primary rounded-lg px-6 sm:px-10 md:px-14 lg:px-12 my-20 md:mx-10 min-h-[260px] md:min-h-[340px]">
    <div className="flex-1 py-8 sm:py-10 md:py-16 lg:py-24 lg:pl-5 flex flex-col gap-4">
      <div className="h-8 sm:h-10 w-3/5 rounded shimmer-bg-dark" />
      <div className="h-8 sm:h-10 w-4/5 rounded shimmer-bg-dark" />
      <div className="h-11 w-40 rounded-full mt-4 shimmer-bg-dark" />
    </div>
    <div className="hidden md:block md:w-1/2 lg:w-[370px] relative py-6">
      <div className="w-full h-full rounded-lg shimmer-bg-dark" />
    </div>
  </div>
);

export const HeaderSkeleton = () => (
  <div className="w-full max-w-[960px] mx-auto">
    <div className="flex items-center rounded-lg px-4 sm:px-7 md:px-10 lg:px-14 bg-[#09090b] w-full aspect-video">
      <div className="w-[56%] sm:w-[52%] flex flex-col items-start justify-center gap-2 sm:gap-3 lg:gap-4">
        <div className="h-4 sm:h-7 lg:h-10 w-4/5 rounded shimmer-bg-dark" />
        <div className="h-4 sm:h-7 lg:h-10 w-3/5 rounded shimmer-bg-dark" />
        <div className="hidden sm:flex items-center gap-3 mt-1 w-full">
          <div className="w-16 md:w-20 lg:w-24 h-7 md:h-9 rounded-full shimmer-bg-dark shrink-0" />
          <div className="flex-1 flex flex-col gap-1.5">
            <div className="h-3 w-full rounded shimmer-bg-dark" />
            <div className="h-3 w-2/3 rounded shimmer-bg-dark" />
          </div>
        </div>
        <div className="h-7 sm:h-9 lg:h-11 w-28 sm:w-36 lg:w-44 rounded-full mt-1 shimmer-bg-dark" />
      </div>
    </div>
  </div>
);

export const AppointmentDetailSkeleton = () => (
  <div>
    <div className="flex flex-col gap-4 sm:flex-row">
      <div className="w-full sm:w-72 h-72 rounded-lg shimmer-bg shrink-0" />
      <div className="flex-1 border border-gray-200 rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 flex flex-col gap-3">
        <div className="h-7 w-48 rounded shimmer-bg" />
        <div className="h-4 w-36 rounded shimmer-bg" />
        <div className="h-4 w-20 rounded mt-3 shimmer-bg" />
        <div className="h-4 w-full max-w-[600px] rounded shimmer-bg" />
        <div className="h-4 w-5/6 max-w-[520px] rounded shimmer-bg" />
        <div className="h-5 w-40 rounded mt-4 shimmer-bg" />
      </div>
    </div>
    <div className="sm:ml-72 sm:pl-4 mt-6">
      <div className="h-5 w-32 rounded shimmer-bg" />
      <div className="flex gap-3 mt-4 overflow-hidden">
        {Array.from({ length: 7 }).map((_, idx) => (
          <div key={idx} className="w-16 h-24 rounded-full shimmer-bg shrink-0" />
        ))}
      </div>
      <div className="flex gap-3 mt-4 overflow-hidden">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="w-24 h-9 rounded-full shimmer-bg shrink-0" />
        ))}
      </div>
      <div className="w-52 h-11 rounded-full mt-6 shimmer-bg" />
    </div>
  </div>
);

export const AppointmentRowSkeleton = ({ count = 3 }) => (
  <div>
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-5 py-4 border-b"
      >
        <div className="w-32 h-32 rounded shimmer-bg shrink-0" />
        <div className="flex-1 flex flex-col gap-2.5 justify-center">
          <div className="h-5 w-44 rounded shimmer-bg" />
          <div className="h-4 w-28 rounded shimmer-bg" />
          <div className="h-3.5 w-52 rounded mt-1 shimmer-bg" />
          <div className="h-3.5 w-40 rounded shimmer-bg" />
        </div>
        <div className="flex flex-col gap-2 justify-end">
          <div className="sm:w-48 h-10 rounded shimmer-bg" />
          <div className="sm:w-48 h-10 rounded shimmer-bg" />
        </div>
      </div>
    ))}
  </div>
);

export const ProfileSkeleton = () => (
  <div className="max-w-lg flex flex-col gap-4 py-2">
    <div className="w-36 h-36 rounded shimmer-bg" />
    <div className="h-8 w-48 rounded mt-2 shimmer-bg" />
    <hr className="bg-zinc-200 h-[1px] border-none" />
    <div className="flex flex-col gap-3 mt-2">
      <div className="h-4 w-40 rounded shimmer-bg" />
      <div className="h-4 w-64 rounded shimmer-bg" />
      <div className="h-4 w-52 rounded shimmer-bg" />
      <div className="h-4 w-60 rounded shimmer-bg" />
    </div>
    <div className="flex flex-col gap-3 mt-3">
      <div className="h-4 w-36 rounded shimmer-bg" />
      <div className="h-4 w-44 rounded shimmer-bg" />
      <div className="h-4 w-44 rounded shimmer-bg" />
    </div>
    <div className="w-32 h-10 rounded-full mt-4 shimmer-bg" />
  </div>
);
