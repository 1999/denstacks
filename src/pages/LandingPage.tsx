import React, { useState, useEffect } from "react";
import { Navigate, Link } from "react-router-dom";
import {
  MagnifyingGlassIcon,
  CloudArrowDownIcon,
  ShieldCheckIcon,
  DevicePhoneMobileIcon,
  ArrowRightIcon,
  BookOpenIcon,
} from "@heroicons/react/24/outline";
import { DEFAULT_LIST_ID } from "../services/database";
import { useStorage } from "../contexts/StorageContext";
import { captureException } from "../utils/sentry";
import { SEO } from "../components/SEO";

export const LandingPage: React.FC = () => {
  const [isNewUser, setIsNewUser] = useState<boolean | null>(null);
  const { storage } = useStorage();

  useEffect(() => {
    storage
      .isLibraryEmpty()
      .then((empty) => setIsNewUser(empty))
      .catch(captureException);
  }, [storage]);

  if (isNewUser === null) {
    return null;
  }

  if (!isNewUser) {
    return <Navigate to={`/mybooks/${DEFAULT_LIST_ID}`} replace />;
  }

  return (
    <>
      <SEO
        title="Den Stacks — Your Private Reading Tracker"
        description="Track your books privately. No accounts, no algorithms, no data sold. Everything stays on your device."
      />

      {/* Hero */}
      <section className="from-library-cream-50 to-library-cream-100 bg-gradient-to-br px-4 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="text-library-burgundy-600 mb-4 text-xs font-bold tracking-widest uppercase">
            No accounts. No ads. No nonsense.
          </p>
          <h1 className="text-library-brown-900 font-serif text-5xl leading-tight font-bold sm:text-6xl">
            Goodreads is Amazon&rsquo;s.
            <br />
            <span className="text-library-burgundy-600">This is yours.</span>
          </h1>
          <p className="text-library-brown-600 mx-auto mt-6 max-w-xl text-xl leading-relaxed">
            Den Stacks tracks every book you&rsquo;ve read. Your data lives in your browser — never
            on a server, never sold, never seen by anyone but you.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              to={`/mybooks/${DEFAULT_LIST_ID}`}
              className="bg-library-burgundy-600 hover:bg-library-burgundy-700 focus:ring-library-burgundy-500 inline-flex items-center rounded-xl px-8 py-4 text-lg font-bold text-white shadow-md transition-all focus:ring-2 focus:ring-offset-2 focus:outline-none"
            >
              <MagnifyingGlassIcon className="mr-2 h-6 w-6" />
              Start your library
            </Link>
            <Link
              to="/import/goodreads"
              className="text-library-brown-700 border-library-brown-200 hover:bg-library-brown-50 focus:ring-library-brown-500 inline-flex items-center rounded-xl border-2 bg-white px-8 py-4 text-lg font-bold shadow-sm transition-all focus:ring-2 focus:ring-offset-2 focus:outline-none"
              rel="nofollow"
            >
              <CloudArrowDownIcon className="mr-2 h-6 w-6" />
              Import from Goodreads
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-8 ring-1 shadow-sm ring-gray-100">
              <ShieldCheckIcon className="text-library-burgundy-600 mb-4 h-10 w-10" />
              <h3 className="text-library-brown-900 mb-2 font-serif text-xl font-bold">
                Genuinely private
              </h3>
              <p className="text-library-brown-600 leading-relaxed">
                Everything is stored in your browser&rsquo;s local database. There&rsquo;s no server
                that knows what you&rsquo;re reading — because there&rsquo;s no account to log into.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-8 ring-1 shadow-sm ring-gray-100">
              <BookOpenIcon className="text-library-burgundy-600 mb-4 h-10 w-10" />
              <h3 className="text-library-brown-900 mb-2 font-serif text-xl font-bold">
                Just your books
              </h3>
              <p className="text-library-brown-600 leading-relaxed">
                While the rest of the internet focuses on recommendations, followers, and ad
                revenue, Den Stacks does one thing: help you track and reference every book
                you&rsquo;ve ever read.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-8 ring-1 shadow-sm ring-gray-100">
              <DevicePhoneMobileIcon className="text-library-burgundy-600 mb-4 h-10 w-10" />
              <h3 className="text-library-brown-900 mb-2 font-serif text-xl font-bold">
                All your devices
              </h3>
              <p className="text-library-brown-600 leading-relaxed">
                Sync between your phone and computer directly — no cloud required. Just scan a
                pairing code and your library transfers peer-to-peer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Import section */}
      <section className="bg-white px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-library-brown-900 mb-4 font-serif text-3xl font-bold">
            Already tracking your books elsewhere?
          </h2>
          <p className="text-library-brown-600 mb-8 text-lg">
            Import your full history in minutes.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { to: "/import/goodreads", label: "Goodreads" },
              { to: "/import/storygraph", label: "Storygraph" },
              { to: "/import/backup", label: "Backup file" },
              { to: "/import/device", label: "Another device" },
            ].map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="text-library-brown-700 border-library-brown-200 hover:bg-library-brown-50 hover:text-library-burgundy-700 inline-flex items-center rounded-lg border bg-gray-50 px-6 py-3 font-semibold transition-colors"
                rel="nofollow"
              >
                {label}
                <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-library-brown-900 px-4 py-20 text-center">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-library-cream-50 mb-4 font-serif text-4xl font-bold">
            Free, forever.
          </h2>
          <p className="text-library-cream-200 mb-10 text-lg leading-relaxed">
            No premium tier. No subscription. Den Stacks is, and will always remain, completely
            free.
          </p>
          <Link
            to={`/mybooks/${DEFAULT_LIST_ID}`}
            className="bg-library-burgundy-600 hover:bg-library-burgundy-500 focus:ring-library-burgundy-500 inline-flex items-center rounded-xl px-8 py-4 text-lg font-bold text-white shadow-md transition-all focus:ring-2 focus:ring-offset-2 focus:outline-none"
          >
            Start your library
            <ArrowRightIcon className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>
    </>
  );
};
