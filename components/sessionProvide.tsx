"use client"

import { SessionProvider } from "next-auth/react";
import React from "react";

const SessProvide = ({ children }: {children : React.ReactNode}) => {
  return (
    <SessionProvider>{children}</SessionProvider>
  )
}
export default SessProvide;