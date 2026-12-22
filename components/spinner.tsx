

const Spinner = ({ height, width, className }: { width: string, height: string, className?: string }) => {
  return (
    <div className="flex items-center justify-center">
      <div className={`w-${width || 5} h-${height || 5} rounded-full border-2 border-transparent ${className} animate-spin`}></div>
    </div>
  );
};

export default Spinner;
