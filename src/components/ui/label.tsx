import React from "react";

export const Label = ({ children }: { children: React.ReactNode }) => {
  return <label className="block mb-1 font-medium">{children}</label>;
};