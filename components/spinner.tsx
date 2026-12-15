

const Spinner = ({ height, width, border }: { width: string, height: string, border?: string }) => {
  return (
    <div className="flex items-center justify-center">
      <div className={`w-${width || 5} h-${height || 5} rounded-full border-2 border-transparent ${ border ? `${border}` : `border-t-zinc-50`} animate-spin`}></div>
    </div>
  );
};

export default Spinner;
