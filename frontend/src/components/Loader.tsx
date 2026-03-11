import React from 'react';

interface LoaderProps {
  isLoading: boolean;
  children: React.ReactNode;
}

const Loader: React.FC<LoaderProps> = ({ isLoading = false, children }) => {
  return (
    <div className="relative">
      {/* Card Content */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
        {/* Your actual card content here */}
        <p className="text-gray-700 dark:text-white">{children}</p>
      </div>

      {/* Overlay Loader */}
      {isLoading ? (
        <div className="absolute inset-0 bg-white/80 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center rounded-2xl z-10">
          <svg
            className="animate-spin w-10 h-10 text-blue-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            fill="currentColor"
          >
            <path d="M304 48a48 48 0 1 0 -96 0 48 48 0 1 0 96 0zm0 416a48 48 0 1 0 -96 0 48 48 0 1 0 96 0zM48 304a48 48 0 1 0 0-96 48 48 0 1 0 0 96zm464-48a48 48 0 1 0 -96 0 48 48 0 1 0 96 0zM142.9 437A48 48 0 1 0 75 369.1 48 48 0 1 0 142.9 437zm0-294.2A48 48 0 1 0 75 75a48 48 0 1 0 67.9 67.9zM369.1 437A48 48 0 1 0 437 369.1 48 48 0 1 0 369.1 437z" />
          </svg>
        </div>
      ) : (
        <></>
      )}
    </div>
  );
};

export default Loader;
