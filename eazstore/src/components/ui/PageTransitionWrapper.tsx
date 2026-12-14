"use client";

import React from "react";
import { usePathname } from "next/navigation";

export const PageTransitionWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();

  return (
    <div key={pathname} className="ios-page-enter flex-1 flex flex-col w-full">
      {children}
    </div>
  );
};

export default PageTransitionWrapper;
