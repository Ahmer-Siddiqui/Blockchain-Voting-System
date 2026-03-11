import React, { useState } from 'react';
import { Modal } from '.';

const CopyIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 mr-2"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 7v4a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 011 1zm0 0v6m0-6h6m-6 6h6m-6 0h6m-6 0v6m6-6v6m6-6v6m-6-6h6m-6 0h6"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V9M9 5h2a2 2 0 002-2v2M9 5h2M7 9h10l-2 2M7 9h10l-2 2m0 0l-2 2m2-2l-2 2"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 7v4a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 011 1zm0 0v6m0-6h6m-6 6h6m-6 0h6m-6 0v6m6-6v6m6-6v6m-6-6h6m-6 0h6"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V9M9 5h2a2 2 0 002-2v2M9 5h2M7 9h10l-2 2M7 9h10l-2 2m0 0l-2 2m2-2l-2 2"
    />
    <path d="M8 7v4a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 011 1zm0 0v6m0-6h6m-6 6h6m-6 0h6m-6 0v6m6-6v6m6-6v6m-6-6h6m-6 0h6" />
    <path d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V9M9 5h2a2 2 0 002-2v2M9 5h2M7 9h10l-2 2M7 9h10l-2 2m0 0l-2 2m2-2l-2 2" />
    <rect x="5" y="5" width="14" height="14" rx="2" ry="2"></rect>
    <rect x="9" y="9" width="6" height="6" rx="1" ry="1"></rect>
  </svg>
);

const CheckIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 mr-2"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

interface ShareableLinkProps {
  isOpen: boolean;
  onClose: () => void;
  link?: string;
}

export const ShareableLink: React.FC<ShareableLinkProps> = ({ link = '', isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      // 2 सेकंड बाद 'Copied' स्टेट को रीसेट करें
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // अगर कॉपी करने में विफल रहे तो कुछ नहीं करते या एरर दिखा सकते हैं
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[550px] m-4">
      <div className="no-scrollbar relative w-full max-w-[950px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-5">
        <div className="px-2 pr-14 h-[50px] verticle-center">
          <h4 className="m-0 p-0 text-2xl font-semibold text-gray-800 dark:text-gray-300/90 h-full flex items-center">
            Shareable public link
          </h4>
        </div>
        <div className="max-h-[400px] overflow-y-auto rounded-lg mt-3">
          {/* Link Bar Container */}
          <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-xl p-1.5 mb-6">
            {/* The Link */}
            <span className="flex-grow truncate px-3 text-sm text-dark dark:text-gray-100 font-mono">
              {link}
            </span>

            {/* Copy Button */}
            <button
              onClick={handleCopy}
              className={`
            flex items-center w-[150px] px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200
            ${
              copied
                ? 'bg-green-500 text-white' // Copied State
                : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800' // Default State
            }
          `}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? 'Copied!' : 'Copy link'}
            </button>
          </div>

          {/* Info Message */}
          <div className="flex items-start text-sm text-gray-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2 mt-0.5 text-yellow-500 flex-shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <p>
              Public links can be reshared. Share
              <span className="font-semibold text-gray-700 dark:text-gray-400"> responsibly</span>,
              <span className="font-semibold text-gray-700 dark:text-gray-400"> delete</span>{' '}
              anytime. If sharing with third-parties, their policies apply.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};
