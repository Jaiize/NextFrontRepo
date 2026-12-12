"use client"

import ThemeToggle from "./themeToggle";
import { usePathname } from "next/navigation";

const Footer = () => {
  const path = usePathname();
  return (
    <div className={`flex gap-2 ${path === "/" ? "justify-start" : "justify-end"} items-center h-fit w-auto mt-5 p-4 max-sm:p-2 border-t-2 border-blue-500`}>
      <span className="font-rob">Toggle theme</span>
      <ThemeToggle />
    </div>
  );
};

export default Footer;
