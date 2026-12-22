"use client";

import ImageViewer from "@/components/imageViewer";
import {
  RawgClickGames,
  RawgScreenshotsResponse,
  Screenshots,
} from "@/rawg.games.type";
import { useNextThemes } from "@/hooks/use-theme-toggle";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { BsNintendoSwitch } from "react-icons/bs";
import { DiAndroid } from "react-icons/di";
import {
  FaApple,
  FaPlaystation,
  FaStar,
  FaSteam,
  FaWindows,
  FaXbox,
} from "react-icons/fa6";
import {
  SiEpicgames,
  SiGogdotcom,
  SiPlaystation2,
  SiPlaystation3,
  SiPlaystation4,
  SiPlaystation5,
} from "react-icons/si";
import { IoLogoAppleAppstore, IoTriangleOutline } from "react-icons/io5";
import { FaRegCircle, FaRegSquare } from "react-icons/fa";
import { RxCross1 } from "react-icons/rx";
import { PiDesktopTowerThin, PiDesktopThin } from "react-icons/pi";
import { FcRating } from "react-icons/fc"; // Rating
import { BsFillCalendarDateFill } from "react-icons/bs";
import { SiCountingworkspro } from "react-icons/si";
import { SiMetacritic } from "react-icons/si";
import { GiConsoleController } from "react-icons/gi";
import { GrAchievement } from "react-icons/gr";
import { FcLinux } from "react-icons/fc"; // New Linux
import { VscDiffAdded } from "react-icons/vsc";
import { MdTipsAndUpdates } from "react-icons/md";
import { CgController } from "react-icons/cg";
import { BiLogoPlayStore } from "react-icons/bi";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const GameDetail = ({ params }: { params: Promise<{ id: string }> }) => {
  const [game, setGame] = useState<RawgClickGames>({});
  const [toMove, setToMove] = useState(false);
  const [info, setInfo] = useState(false);
  const [shots, setShots] = useState<Screenshots[]>([]);
  const [clientX, setClientX] = useState(0);
  const [lastX, setLastX] = useState(0);
  const lastTime = useRef(0);
  const velocity = useRef(0);
  const rafId = useRef(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [index, setIndex] = useState(0);
  const platRef = useRef<HTMLDivElement | null>(null);

  const shotRef = useRef<HTMLDivElement | null>(null);
  const shotsRefMaster = useRef<HTMLDivElement | null>(null);
  const [popOut, setPopOut] = useState(false);

  const { theme } = useNextThemes();

  useEffect(() => {
    const pullOne = async () => {
      try {
        const { id } = await params;
        const res = await fetch(`${BASE_URL}/api/games/one/${id}`);
        const fetched = await res.json();
        const game = fetched as RawgClickGames;
        setGame(game);
      } catch (e) {
        console.error(e);
      }
    };
    pullOne();
  }, [params]);

  // Screenshots fetcher
  useEffect(() => {
    const pullShots = async () => {
      try {
        const { id } = await params;
        const res = await fetch(`${BASE_URL}/api/games/screenshots/${id}`);
        const fetched = await res.json();
        const { results } = fetched as RawgScreenshotsResponse;
        setShots(results);
      } catch (e) {
        console.error(e);
      }
    };
    pullShots();
  }, [params]);

  // Element-revealing detection and implementation for screenshots (slide in from below) ------------------------------------------------------------------------------
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry], observer) => {
        const el = shotsRefMaster.current;
        if (entry.isIntersecting && el) {
          el.dataset.observer = "seen";
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(shotsRefMaster.current as Element);

    return () => observer.disconnect();
  }, []);

  const handlePointerDown = (
    e: React.MouseEvent | React.TouchEvent | MouseEvent,
  ) => {
    if (shotRef.current) {
      e.preventDefault();

      setToMove(true);
      cancelAnimationFrame(rafId.current); // Stops previous gliding
      const x = "touches" in e ? e.touches[0].pageX : e.pageX;
      setClientX(x - (shotRef.current.scrollLeft || 0)); // Same as proper clientX

      setLastX(x - (shotRef.current.scrollLeft || 0));
      velocity.current = 0;
      lastTime.current = performance.now();

      setScrollLeft(shotRef.current.scrollLeft || 0);
      shotRef.current.style.cursor = "pointer";
    }
  };

  const momentum = () => {
    const el = shotRef.current;
    if (!el) return;

    el.scrollLeft += velocity.current; // Start gliding when called
    velocity.current *= 0.95; // Smooth stoppage (0.98 = glides more or slippery)

    // Stops when it's < 0.5
    if (Math.abs(velocity.current) > 0.5) {
      rafId.current = requestAnimationFrame(momentum);
    }
  };

  const handlePointerMove = (
    e: React.MouseEvent | React.TouchEvent | MouseEvent,
  ) => {
    if (toMove && shotRef.current && typeof window !== "undefined") {
      let walk: number;

      e.preventDefault();

      const x = "touches" in e ? e.touches[0].pageX : e.pageX;

      if (window.innerWidth < 1035) {
        /**
         * Manual calculation for clientX is always best: e.clientX may not account for margin right or left but e.pageX - element.scollleft = (proper clientX)
         */
        walk = (x - (shotRef.current.scrollLeft || 0) - clientX) * 0.8;
      } else {
        walk = (x - (shotRef.current.scrollLeft || 0) - clientX) * 0.5;
      }

      const xx = x - (shotRef.current.scrollLeft || 0); // xx is same as proper clientX
      const now = performance.now();
      const dt = now - lastTime.current;

      if (dt > 0) {
        /**
         * 16: 60fps means 1000ms / 60 = 16.666...8 so 16. requestAnimationFrame() fires 60 times per second making it 60fps
         * if requestAnimationFrame() fires 120 times per sec (120fps) then dt * 8 (1000/120 = 8.333....4)
         */
        velocity.current = (-(xx - lastX) / dt) * 16;
      }

      lastTime.current = now;
      setLastX(xx);

      shotRef.current.scrollLeft = scrollLeft - walk;
      shotRef.current.style.cursor = "grabbing";
    }
  };

  const mobileMove = () => {
    if (
      typeof document !== "undefined" &&
      shotRef.current!.scrollLeft !== scrollLeft
    ) {
      document.body.style.overflowY = "hidden";
    }
  };

  const handlePointerUp = () => {
    if (shotRef.current) {
      setToMove(false);
      shotRef.current.style.cursor = "pointer";
      rafId.current = requestAnimationFrame(momentum); // Start gliding
    }
  };

  const mobileUp = () => {
    if (typeof document !== "undefined" && !popOut) {
      document.body.style.overflowY = "visible";
    }
  };

  useEffect(() => cancelAnimationFrame(rafId.current), []); // Stops current mommentum at start-up / render

  // Gives Screenshot projector the clicked image to display first
  const execute = (idx: number) => {
    // Ensures Screenshot projector knows the diffrence between (scroll / move) from a click
    // if the current scrollLeft is != the previous one
    if (shotRef.current!.scrollLeft !== scrollLeft) return;
    setIndex(idx);
    setPopOut(true);
  };

  const bubbleUp = () => {
    setInfo((i) => !i);
  };

  // Click outside hides bubble
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const shutBubble = (p: MouseEvent) => {
      if (platRef.current && !platRef.current.contains(p.target as Node)) {
        setInfo(false);
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("click", shutBubble, { signal });
    }

    return () => controller.abort();
  }, [info]);

  // Makes Screenshots projector Stable
  const makeImageViewerStable = (pop: boolean) => {
    if (typeof document !== "undefined" && pop) {
      document.body.style.overflowY = "hidden";
    } else if (!pop) {
      document.body.style.overflowY = "visible";
    }
  };

  useEffect(() => {
    makeImageViewerStable(popOut);
  }, [popOut]);

  const {
    background_image,
    name,
    slug,
    background_image_additional,
    description_raw,
    platforms,
    genres,
    stores,
    rating,
    released,
    added,
    movies_count,
    metacritic,
    achievements_count,
    esrb_rating,
    playtime,
  } = game;


  const bg_height = `${
    description_raw &&
    description_raw.length > 1400 &&
    description_raw.length < 1550
      ? "h-220 max-sm:h-170"
      : description_raw &&
          description_raw.length > 1560 &&
          description_raw.length < 2000
        ? "h-170 max-sm:h-205"
        : description_raw && description_raw.length > 2000
          ? "h-180 max-sm:h-220 max-md:h-220 md:h-200"
          : "h-170 max-sm:h-138"
  }`;

  const dynamicBg = `${theme === "dark" ? "bg-[#323232]/55" : "bg-[#323232]/25"}`;
  const second_stats =
    (!!movies_count && movies_count >= 1) ||
    (!!playtime && playtime >= 1) ||
    (!!metacritic && metacritic >= 1) ||
    (!!achievements_count && achievements_count >= 1) ||
    esrb_rating;
  const first_stats =
    background_image ||
    (!!added && added >= 1) ||
    (!!genres && genres.length >= 1) ||
    released;

  return (
    <>
      <div
        className={`flex flex-col items-center relative justify-center overflow-hidden ${bg_height}`}
      >
        {background_image && (
          <Image
            loading="eager"
            alt={name || slug}
            width={1920}
            height={1080}
            src={background_image_additional || "/Nocontent.jpg"}
            className={`w-full absolute top-0 left-0 h-full ${theme === "dark" ? "opacity-45" : "opacity-80"} aspect-video object-cover`}
          />
        )}
        {/* add inset-x-0 max-md:text-2xl */}
        <div
          className={`font-rob 2xl:text-7xl xl:text-6xl lg:text-5xl md:text-4xl text-3xl ${name && name.length > 33 && name.length < 37 ? "max-sm:text-[20px]" : name && name.length >= 37 ? "max-sm:text-[16px]" : "max-sm:text-2xl"} 
          w-full absolute top-10 lg:top-20 flex flex-row justify-center max-sm:top-5 max-sm:px-3 hover:cursor-default`}
        >
          {name}
        </div>
        <div
          className={`w-[80%] absolute h-50 top-30 lg:top-50 flex flex-row justify-center font-grotesk z-30 hover:cursor-default transition-opacity ${popOut ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto"} max-sm:top-20 max-sm:text-xs`}
        >
          {description_raw && description_raw}
        </div>
        {background_image && (
          <div
            className={`w-full absolute bg-linear-to-t ${theme === "dark" ? "from-black h-50" : "from-white h-10"} ${popOut ? "opacity-0" : "opacity-100"} transition-opacity to-transparent bottom-0 z-10`}
          />
        )}
      </div>

      {/* Platforms */}
      {!!platforms && platforms.length >= 1 && (
        <div
          ref={platRef}
          className="w-auto relative flex flex-col items-start justify-start space-y-5 mx-3 mt-10 h-auto border-l-3 max-sm:bg-linear-to-r from-[#323232]/10 via-[#323232]/5 to-[#323232]/0 border-blue-500 rounded-2xl p-5"
          aria-label="Platforms"
          onClick={() => bubbleUp()}
        >
          <div
            className={`absolute w-fit -top-5 left-10 origin-bottom-left duration-200 ${info ? "opacity-100 pointer-events-auto scale-100" : "opacity-0 pointer-events-none scale-0"}`}
          >
            <div className={`flex flex-col`}>
              <span
                className={`${dynamicBg} h-7 w-fit text-xs ml-25 rounded-xl pt-1.5 px-2 font-rob -mb-1`}
              >
                Supported Engines
              </span>
              <span
                className={`h-4 w-4 ml-20 rounded-full ${dynamicBg}`}
              ></span>
              <span className={`h-2 w-2 rounded-sm ml-17 ${dynamicBg}`}></span>
            </div>
          </div>
          {/* {description_raw && <div className="text-blue-600 font-cause text-2xl">{description_raw.length}</div>} */}
          {/* {name && <div className="text-blue-600 font-cause text-2xl">{name.length}</div>} */}
          <div className="font-play text-xl max-sm:text-md">Platforms</div>
          <div className="flex flex-row items-center justify-start gap-4 flex-wrap">
            {platforms &&
              platforms.some((p) =>
                p.platform.slug.includes("playstation"),
              ) && (
                // border border-zinc-600
                <div
                  className={`${dynamicBg} rounded-2xl w-auto px-3 h-auto flex flex-col items-start justify-center max-sm:h-20`}
                >
                  <div className={`flex flex-row h-4 w-fit mt-2.5 mb-0.5`}>
                    <IoTriangleOutline
                      className={`text-blue-600 text-xl max-sm:text-lg drop-shadow-lg drop-shadow-blue-500`}
                    />
                    <FaRegCircle
                      className={`text-blue-600 text-xl max-sm:text-lg drop-shadow-md drop-shadow-blue-500`}
                    />
                    <RxCross1
                      className={`text-blue-600 text-xl max-sm:text-lg drop-shadow-lg drop-shadow-blue-500`}
                    />
                    <FaRegSquare
                      className={`text-blue-600 text-xl max-sm:text-lg drop-shadow-md drop-shadow-blue-500`}
                    />
                  </div>
                  <div className="flex flex-row flex-wrap items-center gap-3">
                    {platforms &&
                      platforms.some((p) =>
                        p.platform.slug.includes("playstation2"),
                      ) && (
                        <div className="flex flex-row w-fit items-center gap-2 border border-zinc-500 rounded-md h-6 px-1 my-3">
                          <FaPlaystation className="text-blue-600" />
                          <SiPlaystation2
                            aria-label="PlayStation Icon"
                            className="text-blue-500 text-6xl max-sm:text-5xl"
                          />
                        </div>
                      )}
                    {platforms &&
                      platforms.some((p) =>
                        p.platform.slug.includes("playstation3"),
                      ) && (
                        <div className="flex flex-row w-fit items-center gap-2 border border-zinc-500 rounded-md h-6 px-1 my-3">
                          <FaPlaystation className="text-blue-600" />
                          <SiPlaystation3
                            aria-label="PlayStation Icon"
                            className="text-blue-500 text-5xl max-sm:text-4xl"
                          />
                        </div>
                      )}
                    {platforms &&
                      platforms.some((p) =>
                        p.platform.slug.includes("playstation4"),
                      ) && (
                        <div className="flex flex-row w-fit items-center gap-2 border border-zinc-500 rounded-md h-6 px-1 my-3">
                          <FaPlaystation className="text-blue-600" />
                          <SiPlaystation4
                            aria-label="PlayStation Icon"
                            className="text-blue-500 text-5xl max-sm:text-4xl"
                          />
                        </div>
                      )}
                    {platforms &&
                      platforms.some((p) =>
                        p.platform.slug.includes("playstation5"),
                      ) && (
                        <div className="flex flex-row w-fit items-center gap-2 border border-zinc-500 rounded-md h-6 px-1 my-3">
                          <FaPlaystation className="text-blue-600" />
                          <SiPlaystation5
                            aria-label="PlayStation Icon"
                            className="text-blue-500 text-5xl max-sm:text-4xl"
                          />
                        </div>
                      )}
                  </div>
                </div>
              )}
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("pc")) && (
                <div
                  className={`border border-zinc-500 rounded-2xl w-auto px-3 h-18 flex flex-row gap-4 items-center justify-between max-sm:w-25 max-sm:h-14`}
                >
                  <PiDesktopTowerThin
                    aria-label="Available on windows"
                    className="text-5xl max-sm:text-4xl"
                  />
                  <FaWindows
                    className="text-white-500 text-5xl max-sm:text-4xl"
                    aria-label="Windows Icon"
                  />
                </div>
              )}
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("linux")) && (
                <div
                  className={`border border-zinc-500 rounded-2xl w-auto px-2.5 h-18 flex flex-row gap-4 items-center justify-between max-sm:w-30 max-sm:h-14`}
                >
                  <span
                    aria-label="Available on Linux"
                    className="text-lg font-extrabold max-sm:text-sm"
                  >
                    Linux
                  </span>
                  <FcLinux
                    aria-label="Linux Icon"
                    className={`text-5xl max-sm:text-4xl`}
                  />
                </div>
              )}
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("macos")) && (
                <div
                  className={`border border-zinc-500 rounded-2xl w-auto px-2.5 h-18 flex flex-row gap-4 items-center justify-between max-sm:w-25 max-sm:h-14`}
                >
                  <PiDesktopThin
                    aria-label="Available on MacOS"
                    className="text-5xl max-sm:text-4xl"
                  />
                  <FaApple
                    aria-label="MacOS Icon"
                    className="text-5xl max-sm:text-4xl"
                  />
                </div>
              )}
            {platforms &&
              platforms.some((p) =>
                p.platform.slug.includes("nintendo-switch"),
              ) && (
                <div
                  className={`border border-zinc-500 rounded-2xl w-auto px-2.5 h-18 flex flex-row gap-4 max-sm:gap-2 items-center justify-between max-sm:w-auto max-sm:h-14`}
                >
                  <span
                    aria-label="Available on Nintendo Switch"
                    className="text-lg font-extrabold max-sm:text-sm"
                  >
                    Nintendo
                  </span>
                  <BsNintendoSwitch
                    aria-label="Nintendo Switch Icon"
                    className="text-5xl max-sm:text-4xl"
                  />
                </div>
              )}
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("android")) && (
                <div
                  className={`border border-zinc-500 rounded-2xl w-auto px-2.5 h-18 flex flex-row gap-4 items-center justify-between max-sm:h-14`}
                >
                  <span
                    aria-label="Available on Android"
                    className="text-lg font-extrabold max-sm:text-sm"
                  >
                    Android
                  </span>
                  <DiAndroid
                    aria-label="Android icon"
                    className={`${theme === "dark" ? "text-green-500" : "text-green-700"} text-5xl max-sm:text-4xl`}
                  />
                </div>
              )}
            {platforms &&
              platforms.some((p) => p.platform.slug.includes("xbox")) && (
                <div
                  className={`rounded-2xl w-auto h-18 max-sm:h-14 flex flex-row gap-4 items-center justify-between`}
                >
                  {platforms.some((p) =>
                    p.platform.slug.includes("xbox360"),
                  ) && (
                    <div
                      className={`flex flex-row items-center justify-center gap-2 h-full border ${theme == "dark" ? "border-green-700" : "border-green-500"} rounded-2xl p-2`}
                    >
                      <span
                        aria-label="Available on Xbox"
                        className="text-lg font-extrabold max-sm:text-sm"
                      >
                        Xbox 360
                      </span>
                      <FaXbox
                        aria-label="Xbox Icon"
                        className={`${theme === "dark" ? "text-green-500" : "text-green-700"} text-4xl`}
                      />
                    </div>
                  )}
                  {platforms.some((p) =>
                    p.platform.slug.includes("xbox-one"),
                  ) && (
                    <div
                      className={`flex flex-row items-center justify-center gap-2 h-full border ${theme == "dark" ? "border-green-700" : "border-green-500"} rounded-2xl p-2`}
                    >
                      <span
                        aria-label="Available on Xbox"
                        className="text-lg font-extrabold max-sm:text-sm"
                      >
                        Xbox One
                      </span>
                      <FaXbox
                        aria-label="Xbox Icon"
                        className={`${theme === "dark" ? "text-green-500" : "text-green-700"} text-4xl`}
                      />
                    </div>
                  )}
                  {platforms.some((p) =>
                    p.platform.slug.includes("xbox-series-x"),
                  ) && (
                    <div
                      className={`flex flex-row items-center justify-center gap-2 h-full border ${theme == "dark" ? "border-green-700" : "border-green-500"} rounded-2xl p-2`}
                    >
                      <span
                        aria-label="Available on Xbox"
                        className="text-lg font-extrabold max-sm:text-sm"
                      >
                        Xbox Series X
                      </span>
                      <FaXbox
                        aria-label="Xbox Icon"
                        className={`${theme === "dark" ? "text-green-500" : "text-green-700"} text-4xl`}
                      />
                    </div>
                  )}
                </div>
              )}
          </div>
        </div>
      )}

      {/* Working on the difference between inline and  block */}
      {/* <div className="w-auto h-80 bg-amber-950 inline-flex gap-4 p-4">
        <div className="flex flex-row gap-2">
          <FaXbox className="text-4xl"/>
          <FaXbox className="text-4xl"/>
        </div>
        <div className="flex flex-row gap-2">
          <div className="flex flex-col gap-2">
            <FaXbox className="text-4xl"/>
            <FaXbox className="text-4xl"/>
          </div>
          <div className="flex flex-col gap-2">
            <FaXbox className="text-4xl"/>
            <FaXbox className="text-4xl"/>
          </div>
        </div>
      </div>
      <div>Lorem ipsum dolor sit, amet consectetur adipisicing elit. Sed omnis odit quia, similique harum amet! Tempora eos laborum distinctio necessitatibus illo a nostrum quos, sint esse voluptas officia animi ullam?</div> */}

      {/* Stats  */}
      <div className="w-auto flex flex-row max-sm:flex-col gap-4 h-auto my-7 mx-3">
        <div
          className={`w-1/2 flex flex-col space-y-7 h-fit max-sm:w-full max-sm:space-y-5 ${first_stats ? `${dynamicBg}` : "bg-none"} rounded-xl p-4`}
        >
          {background_image && (
            <div className="flex flex-row justify-between items-center">
              <div className="flex flex-row justify-between items-center gap-2">
                <FcRating size={24} />
                <div className="flex flex-col items-start justify-center">
                  <span className="font-play text-lg">Rating</span>
                  <span className="font-rob text-sm max-sm:text-[11px]">
                    Rating based on how players rated the game.
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <FaStar className="text-yellow-300 text-lg" />
                <span className="text-lg font-grotesk">{rating}</span>
              </div>
            </div>
          )}
          {added >= 1 && (
            <div className="flex flex-row justify-between items-center">
              <div className="flex flex-row justify-between items-center gap-2">
                <VscDiffAdded size={24} />
                <div className="flex flex-col items-start justify-center">
                  <span className="font-play text-lg">Added</span>
                  <span className="font-rob text-sm max-sm:text-[11px]">
                    Amount of RAWG users who added this to their library.
                  </span>
                </div>
              </div>
              <span className="text-lg text-white-600 font-grotesk">
                {String(added).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              </span>
            </div>
          )}
          {genres && (
            <div className="flex flex-row justify-between">
              <div
                className={`flex flex-row justify-between gap-2 items-center ${genres.length >= 3 ? "self-start" : "self-center"}`}
              >
                <CgController size={24} className={`text-amber-600`} />
                <div className="flex flex-col items-start justify-center">
                  <span className={`text-lg font-play`}>
                    {genres.length > 1 ? "Genres" : "Genre"}
                  </span>
                  <span className="font-rob text-sm max-sm:text-[11px]">
                    The game type or category.
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                {genres &&
                  genres.map((g) => (
                    <span key={g.id} className="text-md font-mont">
                      {g.name}
                    </span>
                  ))}
              </div>
            </div>
          )}
          {released && (
            <div className="flex flex-row justify-between items-center">
              <div className="flex flex-row justify-between items-center gap-3">
                <BsFillCalendarDateFill size={19} />
                <div className="flex flex-col items-start justify-center">
                  <span className="text-lg justify-start font-play">
                    Release
                  </span>
                  <span className="font-rob text-sm max-sm:text-[11px]">
                    Release date of this game.
                  </span>
                </div>
              </div>
              <span
                className={`${theme === "dark" ? "text-gray-400" : "text-black"} justify-end text-md font-grotesk`}
              >
                {new Date(released).toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                  day: "2-digit",
                })}
              </span>
            </div>
          )}
        </div>
        {second_stats && (
          <div
            className={`w-1/2 flex flex-col space-y-7 h-auto max-sm:w-full max-sm:space-y-5 ${second_stats ? `${dynamicBg}` : "bg-none"} rounded-xl p-4`}
          >
            {movies_count >= 1 && (
              <div className="flex flex-row justify-between items-center gap-2">
                <div className="flex flex-row justify-between items-center gap-3">
                  <SiCountingworkspro size={20} />
                  <div className="flex flex-col items-start justify-center">
                    <span className="font-play text-lg">Movies Count</span>
                    <span className="font-rob text-sm max-sm:text-[11px]">
                      Number of trailers RAWG has for this game.
                    </span>
                  </div>
                </div>
                <span className="text-lg text-white-600 font-grotesk">
                  {movies_count}
                </span>
              </div>
            )}
            {metacritic >= 1 && (
              <div className="flex flex-row justify-between items-center">
                <div className="flex flex-row justify-between items-center gap-2">
                  <SiMetacritic size={24} className="text-red-500" />
                  <div className="flex flex-col items-start justify-center">
                    <span className="font-play text-lg">Metacritic</span>
                    <span className="font-rob text-sm max-sm:text-[11px]">
                      Critic score: press reviews, not user reviews.
                    </span>
                  </div>
                </div>
                <span className="text-lg text-white-600 font-grotesk">
                  {metacritic}
                </span>
              </div>
            )}
            {playtime >= 1 && (
              <div className="flex flex-row justify-between items-center">
                <div className="flex flex-row justify-center items-center gap-2">
                  <GiConsoleController size={26} />
                  <div className="flex flex-col items-start justify-center">
                    <span className="font-play text-lg">Playtime</span>
                    <span className="font-rob text-sm max-sm:text-[11px]">
                      Average hours spent on this game by players.
                    </span>
                  </div>
                </div>
                <span className="text-lg text-white-600 font-grotesk">
                  {playtime}
                </span>
              </div>
            )}
            {achievements_count >= 1 && (
              <div className="flex flex-row justify-between items-center">
                <div className="flex flex-row justify-between items-center gap-3">
                  <GrAchievement size={20} className="text-yellow-600" />
                  <div className="flex flex-col items-start justify-center">
                    <span className="font-play text-lg">
                      Achievements Count
                    </span>
                    <span className="font-rob text-sm max-sm:text-[11px]">
                      Total number of trophies this game has.
                    </span>
                  </div>
                </div>
                <span className="text-lg text-white-600 font-grotesk">
                  {achievements_count}
                </span>
              </div>
            )}
            {esrb_rating && (
              <div className="flex flex-row justify-between items-center">
                <div className="flex flex-row justify-between items-center gap-2">
                  <MdTipsAndUpdates size={24} className="text-blue-600" />
                  <div className="flex flex-col items-start justify-center">
                    <span className="font-play text-lg">ESRB Rating</span>
                    <span className="font-rob text-sm max-sm:text-[11px]">
                      Rating from ESRB: E(Everyone), T(Teen 13+), M(Mature 17+).
                    </span>
                  </div>
                </div>
                <span className="text-lg text-white-600 font-grotesk">
                  {esrb_rating.name}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
      {/* Requirements  */}
      {platforms && platforms.some((r) => r.requirements?.minimum) && (
        <div
          className={`flex flex-col justify-start my-5 mx-3 space-y-1.5 max-sm:space-y-0 border border-zinc-600 rounded-xl p-4`}
        >
          {platforms && platforms.some((r) => r.requirements?.minimum) && (
            <span className="text-xl justify-start font-play mb-3 max-sm:text-sm">
              PC Requirement
            </span>
          )}
          <div className="w-auto flex flex-row justify-center">
            <div className="h-2 w-full border-t border-zinc-600" />
          </div>
          {platforms &&
            platforms.map((r, i) => (
              <span
                key={i}
                className="text-zinc-500 text-lg font-black max-sm:text-xs"
              >
                {r.requirements?.minimum}
              </span>
            ))}
          {platforms &&
            platforms.map((r, i) => (
              <span
                key={i}
                className="text-zinc-500 text-lg font-black max-sm:text-xs"
              >
                {r.requirements?.recommended}
              </span>
            ))}
        </div>
      )}

      {/* Screenshots */}
      {shots && (
        <div
          ref={shotsRefMaster}
          data-observer="unseen"
          className={`w-auto h-60 max-sm:h-50 mx-3 mb-6 opacity-0 translate-y-15 data-[observer=seen]:opacity-100 data-[observer=seen]:translate-y-0 duration-300 select-none`}
        >
          <div
            ref={shotRef}
            onMouseDown={(e) => handlePointerDown(e)}
            onMouseMove={(e) => handlePointerMove(e)}
            onMouseUp={() => handlePointerUp()}
            onMouseLeave={() => handlePointerUp()}
            onTouchStart={(e) => handlePointerDown(e)}
            onTouchMove={(e) => {
              mobileMove();
              handlePointerMove(e);
            }}
            onTouchEnd={() => {
              mobileUp();
              handlePointerUp();
            }}
            className={`w-${shots.length * 100 + 150}px relative h-full flex flex-row items-center gap-3 overflow-hidden`}
          >
            {shots &&
              shots.map((g, i) => (
                <Image
                  key={i}
                  onClick={() => execute(i)}
                  loading="lazy"
                  alt={g.image}
                  width={1280}
                  height={720}
                  src={g.image || "/Nocontent.jpg"}
                  className={`min-w-100 max-sm:min-w-80 h-full aspect-video object-cover rounded-xl`}
                />
              ))}
          </div>
        </div>
      )}

      {/* Doesn't look good for mobile yet */}
      {/* <div className="relative w-1/2 m-3 rounded-2xl p-5 overflow-hidden isolate before:content-[''] before:absolute before:-inset-[-355%_-50%] before:animate-[spin_2s_linear_infinite] before:bg-linear-to-t before:from-blue-900 before:via-white before:to-red-700 before:bg-clip-padding before:-z-2 after:content-[''] after:absolute after:inset-0.75 after:-z-1 after:bg-[#111] after:rounded-[13px]">
        <span className="relative">Lorem, ipsum dolor sit amet consectetur adipisicing elit. Impedit quae nam iusto cum, rerum, minima voluptatem repellendus consectetur harum beatae nemo at ea soluta laboriosam repudiandae distinctio sint error officia.</span>
      </div> */}

      {/* className={`min-w-100 max-sm:min-w-80 h-full aspect-video object-cover ${i == shots.length - 1 ? 'rounded-r-xl' : i == 0 ? 'rounded-l-xl' : 'rounded-none'}`} */}

      {/* Stores  */}
      {stores &&
        stores.some(
          (p) =>
            p.store.slug.includes("playstation") ||
            p.store.slug.includes("xbox") ||
            p.store.slug.includes("steam") ||
            p.store.slug.includes("epic-games"),
        ) && (
          <section className={`w-full h-auto`}>
            <div
              className={`flex flex-col mx-3 items-start justify-start w-fit text-lg font-mont p-3 rounded-t-2xl ${theme === "dark" ? "bg-[#323232]/45" : "bg-[#323232]/20"} max-sm:text-xs`}
            >
              {stores && "Purchase From"}
            </div>
            <div className="w-fit flex flex-row flex-wrap gap-3 items-start justify-start space-y-1 mx-3 h-auto border border-gray-600 p-4 mb-2 rounded-b-3xl rounded-se-3xl max-sm:w-auto">
              {stores &&
                stores.some((p) => p.store.slug.includes("playstation")) && (
                  <Link
                    href={`https://store.playstation.com/en-us/search/${name}`}
                    target="_blank"
                    aria-label="Playstation store link"
                  >
                    <div
                      className={`${dynamicBg} rounded-2xl w-auto px-4 h-18 transition-shadow duration-300 shadow-md active:shadow-none hover:shadow-blue-600 flex flex-row gap-4 items-center justify-between max-sm:h-13`}
                    >
                      <span
                        aria-label="Available on PlayStation store"
                        className="text-lg cursor-pointer font-rob max-sm:text-sm"
                      >
                        PlayStation Store
                      </span>
                      <FaPlaystation
                        aria-label="PlayStation store Icon"
                        className="text-blue-500 text-5xl max-sm:text-4xl"
                      />
                    </div>
                  </Link>
                )}
              {stores && stores.some((p) => p.store.slug.includes("xbox")) && (
                <Link
                  href={`https://www.xbox.com/en-us/Search/Results?q=${name}`}
                  target="_blank"
                  aria-label="Xbox store link"
                >
                  <div
                    className={`${dynamicBg} rounded-2xl w-auto cursor-pointer px-4 h-18 transition-shadow duration-300 active:shadow-none shadow-md hover:shadow-green-800 flex flex-row gap-4 items-center justify-between max-sm:h-13 max-sm:px-3`}
                  >
                    <span
                      aria-label="Available on Xbox store"
                      className="text-lg font-extrabold max-sm:text-sm"
                    >
                      Xbox Store
                    </span>
                    <FaXbox
                      aria-label="Xbox store Icon"
                      className={`${theme === "dark" ? "text-green-500" : "text-green-700"} text-5xl max-sm:text-4xl`}
                    />
                  </div>
                </Link>
              )}
              {stores && stores.some((p) => p.store.slug.includes("steam")) && (
                <Link
                  href={`https://store.steampowered.com/search?term=${name.replace(/(\s)/g, "+")}`}
                  target="_blank"
                  aria-label="Steam store link"
                >
                  <div
                    className={`${dynamicBg} rounded-2xl cursor-pointer w-auto px-4 h-18 transition-shadow duration-300 active:shadow-none shadow-md hover:shadow-gray-400 flex flex-row gap-4 items-center justify-between max-sm:h-13 max-sm:px-3`}
                  >
                    <span
                      aria-label="Available on Steam store"
                      className="text-lg font-extrabold max-sm:text-sm"
                    >
                      Steam
                    </span>
                    <FaSteam
                      aria-label="Steam Icon"
                      className="text-shadow-white text-5xl max-sm:text-4xl"
                    />
                  </div>
                </Link>
              )}
              {stores &&
                stores.some((p) => p.store.slug.includes("epic-games")) && (
                  <Link
                    href={`https://store.epicgames.com/browse?q=${name}&sortBy=relevancy&sortDir=DESC&count=40`}
                    target="_blank"
                    aria-label="Epic-Games store link"
                  >
                    <div
                      className={`${dynamicBg} cursor-pointer rounded-2xl w-auto px-4 h-18 transition-shadow duration-300 active:shadow-none shadow-md hover:shadow-gray-600 flex flex-row gap-4 items-center justify-between max-sm:h-13 max-sm:px-2.5`}
                    >
                      <span
                        aria-label="Available on Epic-Games store"
                        className="text-lg font-extrabold max-sm:text-sm"
                      >
                        Epic Games
                      </span>
                      <SiEpicgames
                        aria-label="Epic-Games Icon"
                        className="text-gray-500 text-5xl max-sm:text-4xl"
                      />
                    </div>
                  </Link>
               )}
              {stores &&
                stores.some((p) => p.store.slug.includes("gog")) && (
                  <Link
                    href={`https://www.gog.com/en/games?query=${name.replace(/\s+/g, "%20")}`}
                    target="_blank"
                    aria-label="Gogdotcom store link"
                  >
                    <div
                      className={`${dynamicBg} cursor-pointer rounded-2xl w-auto px-4 h-18 transition-shadow duration-300 active:shadow-none shadow-md hover:shadow-gray-600 flex flex-row gap-4 items-center justify-between max-sm:h-13 max-sm:px-2.5`}
                    >
                      <span
                        aria-label="Available on Gogdotcom"
                        className="text-lg font-extrabold max-sm:text-sm"
                      >
                        Gog
                      </span>
                      <SiGogdotcom
                        aria-label="Gogdotcom Icon"
                        className="text-gray-100 text-5xl max-sm:text-4xl"
                      />
                    </div>
                  </Link>
                )}
              {stores &&
                stores.some((p) => p.store.slug.includes("apple-appstore")) && (
                  <Link
                    href={`https://www.apple.com/us/search/${name.replace(/\s+/g, "-").replace(/[:]/g, "%3A")}?src=globalnav`}
                    target="_blank"
                    aria-label="App-Store link"
                  >
                    <div
                      className={`${dynamicBg} cursor-pointer rounded-2xl w-auto px-4 h-18 transition-shadow duration-300 active:shadow-none shadow-md hover:shadow-gray-600 flex flex-row gap-4 items-center justify-between max-sm:h-13 max-sm:px-2.5`}
                    >
                      <span
                        aria-label="Available on App Store"
                        className="text-lg font-extrabold max-sm:text-sm"
                      >
                        Apple Store
                      </span>
                      <IoLogoAppleAppstore aria-label="Available on App Store"
                        className="text-gray-100 text-5xl max-sm:text-4xl"
                      />
                    </div>
                  </Link>
                )}
              {stores &&
                stores.some((p) => p.store.slug.includes("google-play")) && (
                  <Link
                    href={`https://play.google.com/store/search?q=${name.replace(/\s+/g, "%20").replace(/[:]/g, "%3A")}&c=apps`}
                    target="_blank"
                    aria-label="Google-Play store link"
                  >
                    <div
                      className={`${dynamicBg} cursor-pointer rounded-2xl w-auto px-4 h-18 transition-shadow duration-300 active:shadow-none shadow-md hover:shadow-gray-600 flex flex-row gap-4 items-center justify-between max-sm:h-13 max-sm:px-2.5`}
                    >
                      <span
                        aria-label="Available on Google-Play store"
                        className="text-lg font-extrabold max-sm:text-sm"
                      >
                        Google-Play store
                      </span>
                      <BiLogoPlayStore aria-label="Available on Google-Play store"
                        className="text-gray-100 text-5xl max-sm:text-4xl"
                      />
                    </div>
                  </Link>
                )}
            </div>
          </section>
        )}
      {/* Screenshots projector */}
      <ImageViewer
        images={shots}
        index={index}
        setIndex={setIndex}
        popOut={popOut}
        setPopOut={setPopOut}
        name={name}
      />
    </>
  );
};

export default GameDetail;
