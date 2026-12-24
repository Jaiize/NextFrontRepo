import Skeleton from "@/components/skeleton";

const Loading = () => {
  return (
    <div className="flex flex-col min-h-screen w-auto items-center mt-10 mb-8">
      <div className="flex mb-7">
        <Skeleton className="h-10 w-40 rounded-2xl" />
      </div>
      <section className="flex flex-col space-y-3 max-sm:w-full max-md:w-[80%] w-1/2 max-sm:p-4">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 rounded-lg w-20" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 rounded-lg w-20" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 rounded-lg w-20" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 rounded-lg w-20" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 rounded-lg w-20" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 rounded-lg w-20" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
        <div className="self-center w-[70%] my-4 h-10 rounded-3xl">
          <Skeleton className="h-10 rounded-2xl" />
        </div>
        <div className="flex flex-row items-center justify-end gap-3 w-full h-10">
          <Skeleton className="h-5 rounded-lg w-1/3" />
        </div>
      </section>
    </div>
  );
};

export default Loading;