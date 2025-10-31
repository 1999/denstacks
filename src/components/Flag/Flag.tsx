import React from "react";
import { Transition } from "@headlessui/react";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import type { Flag as FlagType } from "../../contexts/FlagContext";

interface FlagProps {
  flag: FlagType;
  onDismiss: (id: string) => void;
}

const icons = {
  success: CheckCircleIcon,
  error: ExclamationCircleIcon,
  warning: ExclamationTriangleIcon,
};

const styles = {
  success: "bg-library-sage-50 border-library-sage-200 text-library-sage-900",
  error: "bg-library-burgundy-50 border-library-burgundy-200 text-library-burgundy-900",
  warning: "bg-library-brown-50 border-library-brown-200 text-library-brown-900",
};

const iconStyles = {
  success: "text-library-sage-600",
  error: "text-library-burgundy-600",
  warning: "text-library-brown-600",
};

export const Flag: React.FC<FlagProps> = ({ flag, onDismiss }) => {
  const Icon = icons[flag.type];

  return (
    <Transition
      show={true}
      appear={true}
      enter="transform ease-out duration-300 transition"
      enterFrom="translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
      enterTo="translate-y-0 opacity-100 sm:translate-x-0"
      leave="transition ease-in duration-100"
      leaveFrom="opacity-100"
      leaveTo="opacity-0"
    >
      <div
        className={`ring-opacity-5 pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg border ring-1 shadow-lg ring-black ${styles[flag.type]} flex items-start space-x-4 p-4`}
      >
        <div className="flex-shrink-0">
          <Icon className={`h-6 w-6 ${iconStyles[flag.type]}`} aria-hidden="true" />
        </div>
        <div className="w-0 flex-1 pt-0.5">
          <p className="text-sm font-medium">{flag.title}</p>
          {flag.description && <p className="mt-1 text-sm opacity-90">{flag.description}</p>}
          {flag.actions && flag.actions.length > 0 && (
            <div className="mt-3 flex space-x-4">
              {flag.actions.map((action, index) => (
                <button
                  key={index}
                  type="button"
                  className="rounded-md bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
                  onClick={() => action.onClick(flag.id)}
                >
                  {action.content}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="ml-4 flex flex-shrink-0">
          <button
            type="button"
            className={`inline-flex rounded-md p-1.5 focus:ring-2 focus:ring-offset-2 focus:outline-none ${iconStyles[flag.type]} hover:bg-black/5`}
            onClick={() => onDismiss(flag.id)}
          >
            <span className="sr-only">Close</span>
            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </Transition>
  );
};
