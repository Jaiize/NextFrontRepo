"use client"

import { useTheme } from "next-themes";
import { useEffect, useState } from "react"

export const useNextThemes = () => {
    const [mount, setMount] = useState(false);
    const { resolvedTheme, setTheme, themes, theme } = useTheme();

    useEffect(() => {
        const execute = () => {
            setMount(true)
        };
        execute();
    }, []);
  
    
    const toggle = () => {
        setTheme(resolvedTheme === "dark" ? "light" : "dark")
    };

    return { theme: mount ? resolvedTheme : undefined, toggle, themes, mount, currentTheme: theme };
}