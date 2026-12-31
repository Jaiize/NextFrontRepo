"use client";

import Link from "next/link";
import { IoHome } from "react-icons/io5";
import { useEffect, useState } from "react";
import Profile from "./profile";
import { SlGameController } from "react-icons/sl";

const NavBar = () => {
  const [shrink, setShrink] = useState(false);
  const [pop, setPop] = useState(false);

  // NavBar height shrink Mechanism on scroll
  const handleHeightShrink = () => {
    if (typeof window !== "undefined" && window.pageYOffset > 0)
      setShrink(true);
    if (typeof window !== "undefined" && window.pageYOffset === 0)
      setShrink(false);
  };

  useEffect(() => {
    const controller = new AbortController();
    if (typeof window !== "undefined") {
      window.addEventListener("scroll", handleHeightShrink, {
        signal: controller.signal,
      });
    }
    return () => controller.abort();
  }, []);

   const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!pop && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setPop(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        setPop(false);
      }
    };

  return (
    <nav
      className={`${shrink ? "h-10" : "h-13"} transition-all duration-300 ease-in-out w-full flex flex-row items-center justify-between gap-3 px-2 backdrop-blur-sm bg-[#343434]/30 sticky top-0 z-50`}
    >
      <Link
       draggable={false}
        href="/"
        className="border-2 border-transparent focus-visible:outline-0 focus-visible:border-2 focus-visible:border-blue-500 focus-visible:rounded-xl select-none"
      >
        <div draggable={false} className="flex flex-row gap-2 max-sm:gap-1 cursor-pointer items-center w-fit p-1">
          <IoHome className="text-xl" />
          <div className="flex items-center justify-between gap-1">
            <span className="font-fr-trad">
              Keakstein
            </span>
            <SlGameController size={20} />
          </div>
        </div>
      </Link>
      <div onKeyDown={handleKeyDown} className={`flex items-center ${!pop ? "has-focus-visible:border-2 has-focus-visible:rounded-lg has-focus-visible:border-blue-600" : "has-focus-visible:border-none has-focus-visible:rounded-none"}`}>
        <Profile pop={pop} setPop={setPop} />
      </div>
    </nav>
  );
};
export default NavBar;
