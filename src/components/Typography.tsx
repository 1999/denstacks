import React from "react";

interface H1Props extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  className?: string;
}

export const H1: React.FC<H1Props> = ({ children, className = "", ...props }) => {
  return (
    <h1
      className={`text-library-brown-900 font-serif text-3xl font-bold tracking-tight md:text-4xl ${className}`}
      {...props}
    >
      {children}
    </h1>
  );
};
