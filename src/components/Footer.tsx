import React from "react";
import { Link } from "react-router-dom";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-library-brown-900 text-library-cream-100">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center space-y-4 md:flex-row md:space-y-0 md:space-x-8">
          <Link
            to="/about"
            className="text-library-cream-200 hover:text-library-cream-50 transition-colors"
          >
            About
          </Link>
          <Link
            to="/contact"
            className="text-library-cream-200 hover:text-library-cream-50 transition-colors"
          >
            Contact
          </Link>
          <Link
            to="/privacy-policy"
            className="text-library-cream-200 hover:text-library-cream-50 transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            to="/terms-of-service"
            className="text-library-cream-200 hover:text-library-cream-50 transition-colors"
          >
            Terms of Service
          </Link>
        </div>
        <div className="border-library-brown-700 text-library-cream-300 mt-8 border-t pt-6 text-center">
          <p>&copy; Den Stacks ❤️ Melbourne, Australia</p>
        </div>
      </div>
    </footer>
  );
};
