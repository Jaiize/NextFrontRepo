"use client";

import { signOut, useSession } from "next-auth/react";
import { useNextThemes } from "../hooks/use-theme-toggle";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MdAccountCircle } from "react-icons/md";
import { PiSignOutFill, PiSignInFill } from "react-icons/pi";
import { IoCreateOutline } from "react-icons/io5";

interface IProfile {
  setPop: React.Dispatch<React.SetStateAction<boolean>>;
  pop: boolean
}

const Profile = ({ pop, setPop }: IProfile) => {
  const { data } = useSession();
  const ref = useRef<HTMLDivElement | null>(null);

  const user = data?.user;
  const router = useRouter();

  const { theme } = useNextThemes()!;

  const path = usePathname();

  const dynamicBg = `${theme === "dark" ? "bg-[#323232]" : "bg-[#323232]/25"}`;

  const signOff = () => {
    signOut({ redirect: false });
    router.push("/");
  };

  useEffect(() => {
    const el = ref.current;

    const onPop = (e: PointerEvent) => {
      if (el && !el.contains(e.target as Node)) {
        setPop(false);
      }
    };

    const controller = new AbortController();
    const { signal } = controller;

    document.addEventListener("pointerdown", onPop, { signal });

    return () => controller.abort();
  }, []);

  return (
    <div
      ref={ref}
      onClick={() => setPop((p) => !p)}
      className="relative h-full cursor-pointer flex items-center w-fit"
    >
      {user?.username && (
        <span
          className={`py-1 px-5 w-fit -z-10 rounded-l-full -mr-3.5 ${dynamicBg} text-sm h-full font-rob`}
        >
          {user?.username}
        </span>
      )}
      {user?.image ? (
        <Image
          alt={"placeholder"}
          src={user.image}
          className="object-cover rounded-full h-9 w-9"
          width={540}
          height={540}
        />
      ) : (
        <MdAccountCircle size={34} className={`${theme === "dark" ? "bg-[#323232]" : "bg-zinc-400"} rounded-full`} />
      )}
      <div
        className={`absolute py-1 shadow-xs shadow-blue-500 rounded-md ${theme === "dark" ? "bg-[#323232]" : "bg-zinc-300"} h-fit min-w-30 top-12 right-0 ${pop ? "scale-100 pointer-events-auto opacity-100" : "scale-50 opacity-0 pointer-events-none"} transition-all duration-200 origin-top-right`}
      >
        {user ? (
          <div className="flex flex-col h-full w-full gap-2">
            {path !== "/account" && 
              <Link href={"/account"} className="pretty-focus">
                <div className="flex flex-row font-grotesk items-center gap-2 h-full w-full p-2 hover:bg-zinc-600">
                  <MdAccountCircle size={24} />
                  <span className="text-[12px]">Account</span>
                </div>
              </Link>
            }
            <button
              className="flex flex-row font-grotesk items-center gap-2 h-full w-full p-2 hover:bg-zinc-600 pretty-focus"
              onClick={() => signOff()}
            >
              <PiSignOutFill size={24} />
              <span className="text-[12px]">Sign out</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col h-full w-full gap-2">
            {path !== "/signup" && 
              <Link href="/signup" className="pretty-focus">
                <div className="flex flex-row items-center gap-2 h-full w-full p-2 hover:bg-zinc-600 font-grotesk">
                  <IoCreateOutline size={24} />
                  <span className="text-[12px]">Sign up</span>
                </div>
              </Link>
            }
            {path !== "/login" && 
              <Link href={"/login"} className="pretty-focus">
                <div className="flex flex-row items-center gap-2 h-full w-full p-2 hover:bg-zinc-600 font-grotesk">
                  <PiSignInFill size={24} />
                  <span className="text-[12px]">Log in</span>
                </div>
              </Link>
            }
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
