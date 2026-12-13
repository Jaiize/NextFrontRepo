"use client"
import React from 'react'
import { ThemeProvider } from 'next-themes'

const Provider = ({ children, ...props }: React.ComponentProps<typeof ThemeProvider>) => {
  // This is to fix script tag warning!
  const scriptProps = typeof window === "undefined" ? undefined : ({ type: "application/json" } as const)
  return (
    <ThemeProvider {...props} scriptProps={scriptProps}>{children}</ThemeProvider>
  )
}

export default Provider