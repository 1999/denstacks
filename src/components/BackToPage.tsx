import type { MouseEventHandler } from "react";
import { Link } from "react-router-dom";

export type Props = {
  url: string;
  pageTitle: string;
  onClick?: MouseEventHandler<unknown>;
};

export const BackToPage: React.FC<Props> = ({ url, pageTitle, onClick }) => {
  return (
    <div className="mb-6 px-4 sm:px-0">
      <Link
        to={url}
        onClick={onClick}
        className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
      >
        <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to {pageTitle}
      </Link>
    </div>
  );
};
