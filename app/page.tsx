"use client";

import Card from "@/components/card";
import { RawgGame, RawgResponse } from "@/rawg.games.type";
import React, { useEffect, useRef, useState } from "react";
import { useDebounce } from "react-use";
import { GrLinkPrevious, GrLinkNext } from "react-icons/gr";
import CustomSelect from "@/components/customSelect";
import SideNav from "@/components/sidenav";
import Searchbar from "@/components/searchbar";
import ScrollTop from "@/components/scrollTop";
import CachedRawg from "@/lib/data/Rawgames";
import CachedSteam from "@/lib/data/SteamGames";
import { useNextThemes } from "@/hooks/use-theme-toggle";

export interface searchProps {
  pageNum: number;
  pageSize?: string;
  search?: string;
  orderBy?: string;
  gen?: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

if (!BASE_URL) {
  throw new Error("BASE_URL cannot be fetched from environment variable");
}

const LandingPage = () => {
  const [games, setGames] = useState<RawgGame[]>([]);
  const [loading, setLoading] = useState(false);
  const [sideNav, setSideNav] = useState(false);
  const [genre, setGenre] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [debounceSearch, setDebounceSearch] = useState("");
  const [order, setOrder] = useState("");
  const ref = useRef<HTMLElement | null>(null);

  /**
   * Purpose is to cancel or abort previous request (this is specifically for page refresh where all dependencies in useEffect get value parsed to them
   * Implemented in searchGames() method
   * */
  const conRef = useRef<AbortController | null>(null);

  const { theme } = useNextThemes();

  /** ------------------------------------
   * Fill-up hook
   */
  useEffect(() => {
    const searched = localStorage.getItem("searched");
    const localGenre = localStorage.getItem("genre");
    const localOrder = localStorage.getItem("order");
    const localPage = localStorage.getItem("page");

    const feedThem = () => {
      if (!localPage) localStorage.setItem("page", page.toString());
      if (searched) setSearch(searched);
      if (localGenre) setGenre(localGenre);
      if (localPage) setPage(Number(localPage));
      if (localOrder) setOrder(localOrder);
    };
    feedThem();
  }, []);

  /** ------------------------------------
   * Array of object options to order from
   */

  const options = [
    { value: "popularity", label: "Popularity", slug: "known" },
    { value: "created", label: "Created", slug: "asc" },
    { value: "-created", label: "Created", slug: "dsc" },
    { value: "released", label: "Release Date", slug: "asc" },
    { value: "-released", label: "Release Date", slug: "dsc" },
    { value: "metacritic", label: "Metacritic", slug: "asc" },
    { value: "-metacritic", label: "Metacritic", slug: "dsc" },
    { value: "name", label: "Name", slug: "az" },
    { value: "-name", label: "Name", slug: "za" },
    { value: "rating", label: "Rating", slug: "asc" },
    { value: "-rating", label: "Rating", slug: "dsc" },
  ];

  // searcGames method ------------------------------------------------------------------------------------------------------------

  const searchGames = async ({
    pageNum,
    orderBy,
    pageSize,
    search,
    gen,
  }: searchProps) => {
    setLoading(true);
    conRef.current?.abort();

    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        page_size: pageSize || "40",
      });

      conRef.current = new AbortController();
      const { signal } = conRef.current;

      if (search) params.append("search", search);

      if (orderBy) params.append("ordering", orderBy);

      if (gen) params.append("genres", gen);

      const res = await fetch(`${BASE_URL}/api/games/?${params}`, { signal });
      const fetched = await res.json();
      const rawg = (fetched as RawgResponse).results;

      if (rawg && rawg.length > 0) {
        setGames(rawg);
      }
    } catch (e) {
      // To ignore operation was aborted error in devIndicators
      if (e.name == "AbortError") {
        return;
      }
      console.error(
        e instanceof Error
          ? e.message
          : "An error has occurred while fetching your searched games",
      );
    } finally {
      setLoading(false);
    }
  };

  /** ------------------------------------------------------------------------------------------------------------
   * Order Effect and init view Effect
   */

  useEffect(() => {
    const pullOrder = () => {
      if (order.includes("-name")) {
        setDebounceSearch("z");
      } else if (order.includes("name")) {
        setDebounceSearch("a");
      } else {
        searchGames({ pageNum: page, orderBy: order, gen: genre });
      }
    };
    pullOrder();
  }, [order]);

  /** ------------------------------------------------------------------------------------------------------------
   * Genres Effect
   */
  useEffect(() => {
    const pullGenre = () => {
      searchGames({ pageNum: page, gen: genre, orderBy: order });
    };
    pullGenre();
  }, [genre]);

  /** ------------------------------------------------------------------------------------------------------------
   * Init view Effect
   */

  useEffect(() => {
    const searched = localStorage.getItem("searched");
    const localGenre = localStorage.getItem("genre");
    const localOrder = localStorage.getItem("order");
    const localPage = localStorage.getItem("page");

    const pull = async () => {
      try {
        setLoading(true);

        const params = new URLSearchParams({
          page: localPage!.toString(),
          page_size: "40",
        });

        const res = await fetch(`${BASE_URL}/api/games/?${params}`);
        const fetched = await res.json();
        const RAWG = (fetched as RawgResponse).results;
        setGames(RAWG);
        setLoading(false);
      } catch (e) {
        // const tempGames = CachedSteam as unknown
        // const tempGames = CachedRawg as unknown
        // setGames(tempGames as RawgGame[]);
        console.error(
          e instanceof Error
            ? e.message
            : "A serious error has occurred while fetching your games data",
        );
        setLoading(false);
      }
    };

    if (!searched && !localGenre && !localOrder) {
      pull();
    }
  }, []);

  /**  ------------------------------------------------------------------------------------------------------------------------------------------------
   *  Debounce => search
   */

  useDebounce(() => setDebounceSearch(search), 450, [search]);

  useEffect(() => {
    const pullSearch = () => {
      searchGames({ pageNum: page, search: debounceSearch });
      if (debounceSearch && debounceSearch !== "a" && debounceSearch !== "z")
        localStorage.setItem("searched", debounceSearch);
    };
    pullSearch();
  }, [debounceSearch]);

  /**  ------------------------------------------------------------------------------------------------------------------------------------------------
   *  clean up search
   */

  const cleanUpSearch = () => {
    setSearch("");
    localStorage.setItem("page", "1");
    localStorage.setItem("searched", "");
  };

  /** ------------------------------------------------------------------------------------------------------------------------------------------------
   * Handles previous and next page
   */

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    localStorage.setItem("page", newPage.toString());
    searchGames({
      pageNum: newPage,
      search: debounceSearch,
      gen: genre,
      orderBy: order,
    });
  };

  // Parent sidenav helper for keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement | SVGSVGElement>) => {
    if (!sideNav && (e.key === " " || e.key === "Enter")) {
      e.preventDefault();
      setSideNav(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setSideNav(false);
    }
  };

  const dynamicBg = `${theme === "dark" ? "bg-[#212020]" : theme === "light" ? "bg-[#bab6b6]" : ""}`;

  return (
    <section className={`${sideNav ? "flex" : "block"} min-h-screen`}>
      {/* Wrapper for Sidenav and svg */}
      {/* ${!sideNav ? "max-sm:has-focus-visible:border-2 max-sm:has-focus-visible:border-transparent has-focus-visible:border-2 has-focus-visible:rounded-lg has-focus-visible:border-blue-600" : "pretty-focus"} */}
      <div
        className={`inline relative transition-opacity duration-200 pretty-focus ${sideNav ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto"}
        `}
      >
        <svg
          onKeyDown={handleKeyDown}
          tabIndex={0}
          onClick={() => {
            setSideNav(true);
          }}
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
          fill="none"
          className={`w-8 h-8 m-3 cursor-pointer absolute`}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M0 3 H24 M0 12 H24 M0 21 H24"
          />
        </svg>
      </div>
      <aside
        ref={ref}
        onKeyDown={handleKeyDown}
        className={`border-2 border-transparent w-auto transition-all duration-300 ${
          sideNav
            ? "flex translate-x-0 opacity-100 pointer-events-auto md:sticky md:top-13 h-fit"
            : "-translate-x-100 opacity-0 pointer-events-none absolute"
        } max-md:absolute max-md:z-30 max-md:bg-zinc-700/30 max-md:backdrop-blur-sm max-md:w-full`}
      >
        <div className="flex min-w-full">
          <SideNav
            setGenre={setGenre}
            genre={genre}
            setSideNav={setSideNav}
            sideNav={sideNav}
            masterRef={ref}
          />
        </div>
      </aside>
      {/* Wrapper for title and search bar and main grid */}
      <main className="overflow-hidden">
        <div className="flex flex-col justify-center w-full mb-5">
          <div className="flex flex-row justify-center w-full">
            <div
              className={`font-play max-sm:mt-15 max-sm:px-1 h-10 text-3xl max-sm:text-2xl mt-10 mb-2 max-sm:mb-0 text-transparent bg-linear-to-r from-blue-500 to-red-600 bg-clip-text select-none`}
            >
              Find Your Favourite Games
            </div>
          </div>
          {/* Wrapper for search bar */}
          <Searchbar
            debounceSearch={debounceSearch}
            page={page}
            search={search}
            searchGames={searchGames}
            setSearch={setSearch}
            cleanUpSearch={cleanUpSearch}
          />
        </div>
        {/* Wrapper for sorting */}
        <div
          className={`flex flex-row items-center justify-between shadow-sm hover:shadow-mauve-600 transition-shadow duration-300 gap-1 w-fit ml-3 max-sm:ml-3.5 ${dynamicBg} h-10 px-3 rounded-xl 
          max-sm:w-fit max-sm:pl-3`}
        >
          <div className="font-grotesk text-sm w-fit mr-1.5 max-sm:text-xs max-sm:mr-0 hover:cursor-default">
            Order by:
          </div>
          <CustomSelect
            onChange={setOrder}
            options={options}
            placeholder="Select order..."
            value={order}
          />
        </div>
        {/* Grid view */}
        <ul
          className={`min-h-screen grid grid-cols-1 mb-20 sm:grid-cols-2 justify-items-center ${sideNav ? "2xl:grid-cols-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "2xl:grid-cols-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"} gap-2.5 p-2`}
        >
          {games &&
            games.length > 0 &&
            games.map((g) => (
              <li key={g.id} className="max-sm:px-1">
                <Card {...g} sideNav={sideNav} />
              </li>
            ))}
        </ul>
        <div className="flex flex-row items-center justify-evenly w-full my-10">
          <button
            className={`flex flex-row items-center justify-between disabled:opacity-20 rounded-xl h-10 transition-all duration-300 pretty-focus ${page <= 1 ? "hover:shadow-none" : "hover:shadow-xs shadow-gray-800 cursor-pointer"}`}
            onClick={() => handlePageChange(page - 1)}
            disabled={loading || page <= 1}
            type="button"
          >
            {page >= 2 && <GrLinkPrevious className="text-white ml-2" />}
            <div className="font-cause text-sm w-28">Previous page</div>
          </button>
          <button
            className="flex flex-row justify-between h-10 items-center rounded-xl transition-shadow duration-300 hover:shadow-xs shadow-gray-800 pretty-focus"
            onClick={() => handlePageChange(page + 1)}
            disabled={loading}
            type="button"
          >
            <div className="font-cause text-sm h-fit w-23 hover:cursor-pointer">
              Next page
            </div>
            <GrLinkNext className="text-white mr-2" />
          </button>
        </div>
        <ScrollTop />
      </main>
    </section>
  );
};

export default LandingPage;
