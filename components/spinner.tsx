

const Spinner = ({ height, width }: { width: string, height: string }) => {
  return (
    <div className="flex items-center justify-center">
      <div className={`w-${width || 5} h-${height || 5} rounded-full border-2 border-transparent border-t-zinc-50 animate-spin`}></div>
    </div>
  );
};

export default Spinner;
