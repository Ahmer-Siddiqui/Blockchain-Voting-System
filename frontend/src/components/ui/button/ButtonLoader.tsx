import React from 'react';
import Button from './Button';

interface ButtonLoaderProps {
  loading: boolean;
  children?: React.ReactNode;
  loadingTitle?: string;
  className?: string;
  size?: 'sm' | 'md';
  type?: 'button' | 'submit';
  disabled?: boolean;
  btnClick?: () => void;
}

const ButtonLoader: React.FC<ButtonLoaderProps> = ({
  loading,
  children,
  loadingTitle = 'Loading...',
  className = 'w-full',
  size = 'sm',
  type = 'submit',
  disabled = false,
  btnClick = () => {}
}) => {
  return (
    <Button
      className={className}
      size={size}
      type={type}
      disabled={loading || disabled}
      onClick={btnClick}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="w-4 h-4 animate-spin text-gray-800" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
            />
          </svg>
          {loadingTitle}
        </span>
      ) : (
        children || 'Submit'
      )}
    </Button>
  );
};

export default ButtonLoader;
