"use client";

import { useNextThemes } from "@/hooks/use-theme-toggle";
import ThemeToggle from "./themeToggle";
import { usePathname } from "next/navigation";


const Footer = () => {
  const path = usePathname();
  const { theme } = useNextThemes();
  
  // const dynamicBg = `${theme === "light" ? "bg-gray-300" : "bg-[#323232]"}`;

  return (
    <div
      className={`flex gap-2 ${path === "/" ? "justify-start" : "justify-end"} ${path === "/account" && theme === "dark" ? "bg-zinc-900" : path === "/account" ? "mt-0" : "mt-5"} items-center h-fit w-auto p-4 max-sm:py-2 max-sm:px-4 border-t border-blue-500`}
    >
      <span className="font-rob">Toggle theme</span>
      <ThemeToggle />
    </div>
  );
};

export default Footer;
