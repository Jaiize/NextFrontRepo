"use client";

import { RawgGenre, RawgPlatform, Store } from "@/rawg.games.type";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  FaPlaystation,
  FaXbox,
  FaWindows,
  FaStar,
  FaApple,
  FaSteam,
} from "react-icons/fa6";
import { FcLinux } from "react-icons/fc";
import { DiAndroid } from "react-icons/di";
import { BsNintendoSwitch } from "react-icons/bs";
import { SiEpicgames } from "react-icons/si";
import { BiLogoPlayStore } from "react-icons/bi";
import { IoLogoAppleAppstore } from "react-icons/io5";
import { SiGogdotcom } from "react-icons/si";
import { TbDeviceNintendo } from "react-icons/tb";
import Link from "next/link";
import { useNextThemes } from "../hooks/use-theme-toggle";

export type CardProps = {
  background_image: string;
  name: string;
  id: number;
  rating: number;
  released: string;
  genres: RawgGenre[];
  platforms: RawgPlatform[];
  stores: Store[];
  sideNav: boolean;
};

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

if (!BASE_URL) {
  throw new Error("BASE_URL cannot be fetched from environment variable");
}

const Card = ({
  background_image,
  name,
  rating,
  genres,
  released,
  platforms,
  stores,
  id,
  sideNav,
}: CardProps) => {
  const [show, setShow] = useState(false);
  const divRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useNextThemes()!;

  // Close opened card when outside click is detected
  useEffect(() => {
    // (div && e.target !== div)
    const div = divRef.current;
    const handleOutsideClick = (e: MouseEvent) => {
      if (div && !div.contains(e.target as Node)) setShow(false);
    };

    const controller = new AbortController();
    const { signal } = controller;

    if (typeof document !== "undefined") {
      document.addEventListener("mousedown", handleOutsideClick, { signal });
    }
    return () => controller.abort();
  }, [show]);

  // Available Stores
  const isAvailable =
    stores &&
    (stores.some((p) => p.store.slug.includes("steam")) ||
      stores.some((p) => p.store.slug.includes("epic-games")) ||
      stores.some((p) => p.store.slug.includes("playstation")) ||
      stores.some((p) => p.store.slug.includes("apple-appstore")) ||
      stores.some((p) => p.store.slug.includes("gog")) ||
      stores.some((p) => p.store.slug.includes("google-play")) ||
      stores.some((p) => p.store.slug.includes("xbox")));

  const dynamicBg = `${theme === "dark" ? "bg-[#212020]" : theme === "light" ? "bg-[#bab6b6]" : ""}`;

  return (
    <div ref={divRef} className={`relative`}>
      <div
        className={`${dynamicBg} shadow-md flex flex-col transition-shadow rounded-[10px] duration-200 hover:shadow-gray-900 ${show ? "rounded-b-none shadow-none" : ""}`}
      >
        <div className="rounded-t-[10px] overflow-hidden">
          <Link
            href={`/carousel/${id}`}
            className={`${sideNav ? "max-sm:pointer-events-none" : "max-sm:pointer-events-auto"}`}
          >
            <Image
              className="min-w-full h-48 aspect-auto cursor-pointer object-cover"
              title={name}
              alt={`${name} cover art`}
              src={background_image || "/Nocontent.jpg"}
              width={1280}
              height={720}
              loading="eager"
              sizes="(max-width: 360px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          </Link>
        </div>
        <div
          className={`h-1/2 flex flex-col justify-center ${show ? "px-4 pt-4 pb-2" : "p-4"}`}
        >
          <div className="flex flex-row gap-2 mb-2" aria-label="Platforms">
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("pc")) && (
                <FaWindows
                  aria-label="Available on windows"
                  className="text-white-500"
                />
              )}
            {platforms &&
              platforms.some((p) =>
                p.platform.slug.includes("playstation"),
              ) && (
                <FaPlaystation
                  aria-label="Available on PlayStation"
                  className="text-blue-500"
                />
              )}
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("xbox")) && (
                <FaXbox
                  aria-label="Available on Xbox"
                  className={`${theme === "dark" ? "text-green-500" : "text-green-700"}`}
                />
              )}
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("linux")) && (
                <FcLinux aria-label="Available on Linux" className={``} />
              )}
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("macos")) && (
                <FaApple
                  aria-label="Available on MacOS"
                  className="text-white-500"
                />
              )}
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("android")) && (
                <DiAndroid
                  aria-label="Available on Android"
                  className={`${theme === "dark" ? "text-green-500" : "text-green-700"}`}
                />
              )}
            {platforms &&
              platforms.some((p) =>
                p.platform.slug.includes("nintendo-switch"),
              ) && (
                <BsNintendoSwitch
                  aria-label="Available on Nintendo-switch"
                  className="text-white-500"
                />
              )}
          </div>
          <Link
            href={`/carousel/${id}`}
            className={`flex flex-row justify-start items-center pretty-focus w-fit`}
          >
            <p
              className={`font-rob ${show ? "line-clamp-none max-sm:line-clamp-1" : "line-clamp-1"} ${sideNav ? "max-sm:pointer-events-none" : "max-sm:pointer-events-auto"} max-sm:text-sm text-md hover:text-blue-600 mt-2 hover:cursor-pointer mb-1.5`}
            >
              {name}
            </p>
          </Link>
          <div className="flex flex-row justify-between mt-1">
            <span
              className={`${theme === "dark" ? "text-zinc-400" : "text-zinc-900"} text-sm font-rob cursor-default`}
            >
              Rating
            </span>
            <span className="flex items-center cursor-default text-xs">
              <FaStar size={12} className="text-yellow-300 mx-1 mb-0.5" />
              {rating}
            </span>
          </div>
          {/* Shrink filler for card below a currently opened card in small screens */}
          {show && (
            <span className="max-sm:h-13 max-sm:z-0 max-sm:pointer-events-none" />
          )}
          <section
            className={`${theme === "dark" && show ? "bg-[#212020]" : theme === "light" && show ? "bg-[#bab6b6] shadow-none" : ""} transition-shadow duration-300 
            ${show ? "absolute max-sm:top-[85%] top-full z-20 w-full left-0 right-0 px-4 pb-4 shadow-md hover:shadow-gray-900 rounded-b-[10px]" : "relative z-10"}`}
          >
            {show && (
              <>
                {genres.length > 0 && (
                  <div>
                    <hr className="mb-1 text-zinc-500" />
                    <div className="flex flex-row justify-between">
                      <span
                        className={`text-sm font-rob cursor-default ${theme === "dark" ? "text-zinc-400" : "text-zinc-900"}`}
                      >
                        {genres.length > 1 ? "Genres" : "Genre"}
                      </span>
                      <div className="flex flex-col items-end justify-center">
                        {genres &&
                          genres.map((g) => (
                            <span
                              key={g.id}
                              className="text-xs cursor-default font-grotesk"
                            >
                              {g.name}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
                <hr className="my-1 text-zinc-500" />
                {stores && isAvailable && (
                  <>
                    <div className="flex flex-row justify-between my-1.5">
                      <span
                        className={`text-sm font-rob ${theme === "dark" ? "text-zinc-400" : "text-zinc-900"} cursor-default `}
                      >
                        {stores.length > 1 ? "Stores" : "Store"}
                      </span>
                      <div
                        className={`flex flex-row items-center duration-500 ${show ? "animate-in fade-in-0 slide-in-from-right-30" : "animate-out fade-out-100 slide-out-to-right-5"}`}
                      >
                        {stores &&
                          stores.some((p) =>
                            p.store.slug.includes("google-play"),
                          ) && (
                            <BiLogoPlayStore
                              aria-label="Available on Google-Play store"
                              className={`text-white-500 ${!sideNav && stores.length > 7 ? "lg:ml-1 ml-1.5" : "ml-1.5"} text-lg`}
                            />
                          )}
                        {stores &&
                          stores.some((p) =>
                            p.store.slug.includes("playstation-store"),
                          ) && (
                            <FaPlaystation
                              aria-label="Available on PlayStation store"
                              className={`text-white-500 ${!sideNav && stores.length > 7 ? "lg:ml-1 ml-1.5" : "ml-1.5"} text-lg`}
                            />
                          )}
                        {stores &&
                          stores.some((p) => p.store.slug.includes("xbox")) && (
                            <FaXbox
                              aria-label="Available on Xbox store"
                              className={`text-white-500 ${!sideNav && stores.length > 7 ? "lg:ml-1 ml-1.5" : "ml-1.5"} text-lg`}
                            />
                          )}
                        {stores &&
                          stores.some((p) =>
                            p.store.slug.includes("nintendo"),
                          ) && (
                            <TbDeviceNintendo
                              aria-label="Available on Xbox store"
                              className={`text-white-500 ${!sideNav && stores.length > 7 ? "lg:ml-1 ml-1.5" : "ml-1.5"} text-lg`}
                            />
                          )}
                        {stores &&
                          stores.some((p) =>
                            p.store.slug.includes("apple-appstore"),
                          ) && (
                            <IoLogoAppleAppstore
                              aria-label="Available on App Store"
                              className={`text-white-500 ${!sideNav && stores.length > 7 ? "lg:ml-1 ml-1.5" : "ml-1.5"} text-lg`}
                            />
                          )}
                        {stores &&
                          stores.some((p) =>
                            p.store.slug.includes("steam"),
                          ) && (
                            <FaSteam
                              aria-label="Available on Steam store"
                              className={`text-white-500 ${!sideNav && stores.length > 7 ? "lg:ml-1 ml-1.5" : "ml-1.5"} text-lg`}
                            />
                          )}
                        {stores &&
                          stores.some((p) => p.store.slug.includes("gog")) && (
                            <SiGogdotcom
                              aria-label="Available on Gogdotcom"
                              className={`text-white-500 ${!sideNav && stores.length > 7 ? "lg:ml-1 ml-1.5" : "ml-1.5"} text-lg`}
                            />
                          )}
                        {stores &&
                          stores.some((p) =>
                            p.store.slug.includes("epic-games"),
                          ) && (
                            <SiEpicgames
                              aria-label="Available on Epic-Games"
                              className={`text-white-500 ${!sideNav && stores.length > 7 ? "lg:ml-1 ml-1.5" : "ml-1.5"} text-lg`}
                            />
                          )}
                      </div>
                    </div>
                    <hr className="my-1 text-zinc-500" />
                  </>
                )}
                <div className="flex flex-row justify-between">
                  <span
                    className={`text-sm font-rob ${theme === "dark" ? "text-zinc-400" : "text-zinc-900"} cursor-default`}
                  >
                    Release
                  </span>
                  <span
                    className={`text-xs font-rob ${theme === "dark" ? "text-zinc-300" : "text-zinc-900"} cursor-default`}
                  >
                    {new Date(released).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                      day: "2-digit",
                    })}
                  </span>
                </div>
              </>
            )}
            {show && (
              <div
                className={`flex flex-row text-[11px] font-sans cursor-default ${theme === "dark" ? "text-zinc-400" : "text-zinc-900"} justify-center mt-1.5`}
              >
                Click image to view details
              </div>
            )}
            <div
              className={`${theme === "dark" ? "text-blue-300" : "text-black"} flex flex-row items-center justify-center w-full text-[11px] py-3`}
            >
              <button
                type="button"
                className="flex flex-row items-center justify-between w-20 cursor-pointer pretty-focus"
                onClick={() => setShow((s) => !s)}
              >
                <div className="flex flex-row">
                  {show ? "Show less" : "Show More"}
                </div>
                <svg
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  fill="none"
                  viewBox="0 0 24 24"
                  className={`transition-transform duration-300 ease-in-out w-5 h-5 ${show ? "rotate-180" : ""}`}
                >
                  <path d="M19 9 l-7 7 l-7 -7" />
                </svg>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Card;
