export const DashboardSkeleton = () => (
  <div className="w-full p-4 sm:p-6">
    <div className="h-7 w-48 rounded shimmer-bg mb-5" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center gap-3 bg-white p-5 rounded-xl border border-gray-100"
        >
          <div className="w-14 h-14 rounded-full shimmer-bg shrink-0" />
          <div className="flex flex-col gap-2">
            <div className="h-6 w-16 rounded shimmer-bg" />
            <div className="h-4 w-24 rounded shimmer-bg" />
          </div>
        </div>
      ))}
    </div>
    <div className="bg-white mt-6 border rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full shimmer-bg" />
          <div className="h-5 w-36 rounded shimmer-bg" />
        </div>
        <div className="h-4 w-20 rounded shimmer-bg" />
      </div>
      <div className="divide-y">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="flex items-center px-5 py-3.5 gap-3">
            <div className="w-10 h-10 rounded-full shimmer-bg shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="h-4 w-40 rounded shimmer-bg" />
              <div className="h-3.5 w-28 rounded shimmer-bg" />
            </div>
            <div className="w-16 h-6 rounded shimmer-bg shrink-0" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const TrainerCardsSkeleton = ({ count = 8 }) => (
  <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pt-5">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="border border-gray-200 rounded-xl overflow-hidden bg-white"
      >
        <div className="aspect-[4/3] w-full shimmer-bg" />
        <div className="p-4 flex flex-col gap-2">
          <div className="h-5 w-3/4 rounded shimmer-bg" />
          <div className="h-4 w-1/2 rounded shimmer-bg" />
          <div className="h-4 w-24 rounded mt-1 shimmer-bg" />
        </div>
      </div>
    ))}
  </div>
);

export const TableRowsSkeleton = ({ count = 6 }) => (
  <div className="divide-y">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="flex items-center justify-between gap-4 py-3.5 px-6"
      >
        <div className="h-4 w-6 rounded shimmer-bg max-sm:hidden" />
        <div className="flex items-center gap-2 flex-1">
          <div className="w-8 h-8 rounded-full shimmer-bg shrink-0" />
          <div className="h-4 w-28 rounded shimmer-bg" />
        </div>
        <div className="h-4 w-16 rounded shimmer-bg max-sm:hidden" />
        <div className="h-4 w-32 rounded shimmer-bg flex-1" />
        <div className="h-4 w-14 rounded shimmer-bg" />
        <div className="w-16 h-6 rounded shimmer-bg" />
      </div>
    ))}
  </div>
);

export const TrainerProfileSkeleton = () => (
  <div className="w-full p-4 sm:p-6">
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="w-full lg:w-72 shrink-0 flex flex-col gap-4">
        <div className="w-full h-72 rounded-xl shimmer-bg" />
        <div className="bg-white border rounded-xl p-4 flex flex-col gap-3">
          <div className="h-5 w-28 rounded shimmer-bg" />
          <div className="h-4 w-36 rounded shimmer-bg" />
        </div>
      </div>
      <div className="flex-1 border rounded-xl p-6 sm:p-8 bg-white flex flex-col gap-4">
        <div className="h-8 w-52 rounded shimmer-bg" />
        <div className="h-4 w-44 rounded shimmer-bg" />
        <div className="h-4 w-20 rounded mt-3 shimmer-bg" />
        <div className="h-4 w-full rounded shimmer-bg" />
        <div className="h-4 w-5/6 rounded shimmer-bg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div className="h-20 rounded-lg shimmer-bg" />
          <div className="h-20 rounded-lg shimmer-bg" />
        </div>
      </div>
    </div>
  </div>
);
