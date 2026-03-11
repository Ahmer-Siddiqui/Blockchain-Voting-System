import React, { useEffect } from 'react';

interface FullPageLoaderProps {
  isLoading: boolean;
  children?: React.ReactNode;
}

const FullPageLoader: React.FC<FullPageLoaderProps> = ({ isLoading, children }) => {
  useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isLoading]);

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black">
      {/* Main content */}
      {!isLoading && (
        <div className="w-full h-full flex items-center justify-center">{children}</div>
      )}

      {/* Full-screen overlay loader */}
      {isLoading && (
        <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-white/80 dark:bg-black/70 backdrop-blur-sm">
          <svg
            className="animate-spin w-16 h-16 text-blue-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 512 512"
            fill="currentColor"
          >
            <path d="M304 48a48 48 0 1 0 -96 0 48 48 0 1 0 96 0zm0 416a48 48 0 1 0 -96 0 48 48 0 1 0 96 0zM48 304a48 48 0 1 0 0-96 48 48 0 1 0 0 96zm464-48a48 48 0 1 0 -96 0 48 48 0 1 0 96 0zM142.9 437A48 48 0 1 0 75 369.1 48 48 0 1 0 142.9 437zm0-294.2A48 48 0 1 0 75 75a48 48 0 1 0 67.9 67.9zM369.1 437A48 48 0 1 0 437 369.1 48 48 0 1 0 369.1 437z" />
          </svg>
        </div>
      )}
    </div>
  );
};

export default FullPageLoader;
