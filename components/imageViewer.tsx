"use client";

import { Screenshots } from "@/rawg.games.type";
import Image from "next/image";
import { SetStateAction, useRef } from "react";
import { GrNext, GrPrevious } from "react-icons/gr";
import { GoDownload } from "react-icons/go";
import { MdCancel } from "react-icons/md";
import { download } from "./download";

interface ImageViewProps {
  images: Screenshots[];
  index: number;
  name: string;
  setIndex: React.Dispatch<SetStateAction<number>>;
  popOut: boolean;
  setPopOut: (val: boolean | ((val: boolean) => boolean)) => void;
}

const ImageViewer = ({
  images,
  index,
  popOut,
  setPopOut,
  setIndex,
  name,
}: ImageViewProps) => {
  // const snapref = useRef<HTMLDivElement | null>(null);

  // const onScroll = () => {
  //   const el = snapref.current;
  //   if (!el) return;
  //   setIndex(Math.round(el.scrollLeft / el.clientWidth));
  // };

  const prev = () => {
    // const el = snapref.current;
    // if(!el) return;

    const idx = index === 0 ? images.length - 1 : index - 1;

    // el.scrollTo({
    //   left: idx * el.clientWidth,
    //   behavior: "smooth",
    // });
    
    setIndex(idx);

  };

  const next = () => {
    // const el = snapref.current;
    // if(!el) return;

    const idx = index === images.length - 1 ? 0 : index + 1;

    // el.scrollTo({
    //   left: (idx * el.clientWidth), behavior: "smooth"
    // })
    setIndex(idx);

  };

  const downloadImage = (url: string, name: string) => {
    download(url, name, index);
  };

  return (
    <div
      className={`min-w-full min-h-full fixed inset-0 z-30 transition-transform duration-200 ${popOut ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none scale-50"}`}
    >
      {/* snap-x snap-mandatory overflow-x-auto scroll-smooth scrollbar-none [&::-webkit-scrollbar]:hidden */}
      <div  className="relative w-full h-full backdrop-blur-lg">
        <div
          onClick={() => downloadImage(images[index].image, name)}
          className="absolute left-10 max-sm:left-7 top-15 cursor-pointer h-7 w-7 active:h-5 active:w-5 transition-all duration-300"
        >
          <GoDownload className="h-full w-full" />
        </div>
        <span
          onClick={() => setPopOut(false)}
          className="absolute right-10 top-15 max-sm:right-5 hover:cursor-pointer z-40"
        >
          <MdCancel className="h-7 w-7" />
        </span>

        <span
          onClick={() => prev()}
          className={`active:h-7 active:w-7 h-9 w-9 active:max-sm:h-4 active:max-sm:w-4 max-sm:h-5 max-sm:w-5 transition-all absolute left-10 top-[50%] z-50 hover:cursor-pointer`}
        >
          <GrPrevious className="h-full w-full" />
        </span>

        <div className="flex flex-row justify-center items-center w-full h-full pt-10">
          {images &&
            images.map(({ image }, i) => (
              <Image
                key={i}
                loading="eager"
                alt={image}
                width={1920}
                height={1080}
                src={image || "/Nocontent.jpg"}
                className={`${index === i && popOut === true ? "opacity-100" : "opacity-0"} rounded-xl transition-opacity object-contain w-fit xl:h-180 md:h-112 lg:h-140 absolute`}
              />
            ))}
        </div>
        {/* ${index === i && popOut === true ? "opacity-100" : "opacity-0"} */}

        <span
          onClick={() => next()}
          className="active:h-7 active:w-7 h-9 w-9 active:max-sm:h-4 active:max-sm:w-4 max-sm:h-5 max-sm:w-5 transition-all absolute right-10 top-[50%] z-50 hover:cursor-pointer"
        >
          <GrNext className="h-full w-full" />
        </span>
      </div>
    </div>
  );
};

export default ImageViewer;
