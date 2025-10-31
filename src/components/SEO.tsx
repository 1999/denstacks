import React, { useEffect } from "react";

interface SEOProps {
  title: string;
  description: string;
  children?: React.ReactNode;
}

/**
 * "react-helmet-async" library adds 16Kb which is quite a lot, so we use the built-in
 * HTML meta tags instead.
 */
export const SEO: React.FC<SEOProps> = ({ title, description, children }) => {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);

  return <>{children}</>;
};
