import React from "react";
import { useNavigate } from "react-router-dom";
import { SEO } from "./SEO";
import { H1 } from "./Typography";

interface NotFoundProps {
  title?: string;
  message?: string;
  showBackButton?: boolean;
}

export const NotFound: React.FC<NotFoundProps> = ({
  title = "Page Not Found",
  message = "The page you're looking for doesn't exist.",
  showBackButton = true,
}) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <SEO title={title} description={message} />
      <div className="w-full max-w-md space-y-8 text-center">
        <div>
          <h2 className="text-9xl font-bold text-gray-200">404</h2>
          <H1 className="mb-4">{title}</H1>
          <p className="mb-8 text-lg text-gray-600">{message}</p>

          <div className="space-y-4">
            {showBackButton && (
              <button
                onClick={() => navigate("/")}
                className="inline-flex items-center rounded-md border border-transparent bg-blue-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
              >
                <svg className="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                Go to Home Page
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
