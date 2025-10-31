import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Disclosure } from "@headlessui/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { SearchInput } from "./SearchInput";
import { BarcodeScanButton } from "./BarcodeScanButton";
import { DEFAULT_LIST_ID } from "../services/database";

export const Navbar: React.FC = () => {
  const location = useLocation();

  const myBooksPath = `/mybooks/${DEFAULT_LIST_ID}`;

  const isCurrent = (path: string) => {
    if (path.startsWith("/mybooks/")) {
      return location.pathname.startsWith("/mybooks/");
    }
    return location.pathname === path;
  };
  const linkClasses = (path: string) =>
    `inline-flex items-center border-b-2 px-1 pt-1 text-base font-medium whitespace-nowrap ${
      isCurrent(path)
        ? "border-library-brown-900 text-library-brown-900"
        : "border-transparent text-library-brown-600 hover:border-library-brown-300 hover:text-library-brown-800"
    }`;

  return (
    <Disclosure
      as="nav"
      className="bg-library-cream-300 border-library-cream-500 border-b shadow-lg"
    >
      {({ open }) => (
        <>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 justify-between">
              <div className="flex">
                <div className="flex flex-shrink-0 items-center">
                  <Link to={myBooksPath}>
                    <span className="text-library-brown-900 font-serif text-2xl font-bold">
                      Den \\ Stacks
                    </span>
                  </Link>
                </div>
                <div className="hidden lg:ml-8 lg:flex lg:space-x-8">
                  <Link to={myBooksPath} className={linkClasses(myBooksPath)}>
                    My books
                  </Link>
                  <Link to="/reviews" className={linkClasses("/reviews")}>
                    My reviews
                  </Link>
                  <Link to="/later" className={linkClasses("/later")}>
                    Read later
                  </Link>
                  <Link to="/settings" className={linkClasses("/settings")}>
                    Settings
                  </Link>
                </div>
              </div>

              <div className="hidden lg:ml-6 lg:flex lg:items-center lg:space-x-3">
                <div className="w-80">
                  <SearchInput placeholder="Search for books..." />
                </div>
              </div>

              <div className="-mr-2 flex items-center space-x-2 lg:hidden">
                <BarcodeScanButton />
                <Disclosure.Button className="bg-library-cream-400 text-library-brown-700 hover:bg-library-cream-500 hover:text-library-brown-900 focus:ring-library-burgundy-500 inline-flex items-center justify-center rounded-md p-2 focus:ring-2 focus:outline-none focus:ring-inset">
                  <span className="sr-only">Open main menu</span>
                  {open ? (
                    <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                  )}
                </Disclosure.Button>
              </div>
            </div>
          </div>

          <Disclosure.Panel className="lg:hidden">
            <div className="space-y-1 pt-2 pb-3">
              <Disclosure.Button
                as={Link}
                to={myBooksPath}
                className={`block border-l-4 py-2 pr-4 pl-3 text-base font-medium ${
                  isCurrent(myBooksPath)
                    ? "border-library-brown-900 bg-library-brown-50 text-library-brown-900"
                    : "text-library-brown-600 hover:border-library-brown-300 hover:bg-library-brown-50 hover:text-library-brown-800 border-transparent"
                }`}
              >
                My books
              </Disclosure.Button>
              <Disclosure.Button
                as={Link}
                to="/reviews"
                className={`block border-l-4 py-2 pr-4 pl-3 text-base font-medium ${
                  isCurrent("/reviews")
                    ? "border-library-brown-900 bg-library-brown-50 text-library-brown-900"
                    : "text-library-brown-600 hover:border-library-brown-300 hover:bg-library-brown-50 hover:text-library-brown-800 border-transparent"
                }`}
              >
                My reviews
              </Disclosure.Button>
              <Disclosure.Button
                as={Link}
                to="/later"
                className={`block border-l-4 py-2 pr-4 pl-3 text-base font-medium ${
                  isCurrent("/later")
                    ? "border-library-brown-900 bg-library-brown-50 text-library-brown-900"
                    : "text-library-brown-600 hover:border-library-brown-300 hover:bg-library-brown-50 hover:text-library-brown-800 border-transparent"
                }`}
              >
                Read later
              </Disclosure.Button>
              <Disclosure.Button
                as={Link}
                to="/settings"
                className={`block border-l-4 py-2 pr-4 pl-3 text-base font-medium ${
                  isCurrent("/settings")
                    ? "border-library-brown-900 bg-library-brown-50 text-library-brown-900"
                    : "text-library-brown-600 hover:border-library-brown-300 hover:bg-library-brown-50 hover:text-library-brown-800 border-transparent"
                }`}
              >
                Settings
              </Disclosure.Button>
            </div>
            <div className="border-library-cream-400 border-t pt-4 pb-3">
              <div className="px-4">
                <SearchInput placeholder="Search for books..." />
              </div>
            </div>
          </Disclosure.Panel>
        </>
      )}
    </Disclosure>
  );
};
