import Skeleton from "@/components/skeleton";

const Loading = () => {
  return (
    <div className="flex flex-col">
      <div
        className={`w-auto max-sm:h-65 h-120 relative`}
      >
        <Skeleton
          className="h-full w-full"
        />
      </div>
      <div
        className={`relative min-h-screen w-auto rounded-t-3xl -mt-5`}
      >
        <div
          className={`h-fit w-fit ml-10 max-sm:ml-6 -mt-20 max-sm:-mt-10 relative`}
        >
          <div className="h-55 w-55 max-sm:h-35 max-sm:w-35 rounded-full border-3 border-zinc-900 bg-black">
            <Skeleton
              className="w-full h-full rounded-full"
            />
          </div>
        </div>
        <div className="ml-5 max-sm:ml-3 flex flex-col mt-4 space-y-1.5">
          <Skeleton className="h-8 w-30 mb-5 rounded-xl" />
          <Skeleton className="h-8 w-40 rounded-xl" />
          <Skeleton className="h-8 w-50 rounded-xl" />
          <div className="flex items-center">
            <Skeleton className="h-8 w-60 rounded-xl" />
          </div>
          <Skeleton className="h-12 w-35 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default Loading;