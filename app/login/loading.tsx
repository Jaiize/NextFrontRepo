import Skeleton from "@/components/skeleton";

const Loading = () => {
  return (
    <section className="flex flex-col min-h-screen w-auto items-center mt-10 max-sm:mx-2">
      <div className="flex mb-7">
        <Skeleton className="h-10 w-40 rounded-2xl" />
      </div>
      <div className="flex flex-col space-y-2 max-sm:w-full max-lg:p-4 max-lg:w-[80%] lg:w-1/2 xl:w-1/3">
        <div className="flex flex-col items-start">
          <Skeleton className="h-5 w-1/3 max-sm:w-1/2 rounded-lg my-2" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <div className="flex flex-col items-start mb-10">
          <Skeleton className="h-5 w-35 rounded-lg my-2" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <Skeleton className="self-center w-[70%] mb-4 mt-2 h-10 rounded-3xl" />
        <div className="flex flex-row items-center justify-center sm:justify-start">
          <Skeleton className="w-1/2 h-5 rounded-lg" />
        </div>
      </div>
    </section>
  );
};

export default Loading;