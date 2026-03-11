import React from 'react';
import Button from '@comps/ui/button/Button';

interface SearchStateProps {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
}

interface ButtonProps {
  title: string;
  icon?: React.ReactNode;
  color?: 'primary' | 'outline';
  size?: 'sm' | 'md';
  onClick: () => void;
}

interface TableCardProps {
  title?: string;
  desc?: string;
  className?: string;
  children: React.ReactNode;
  isSearch?: boolean;
  searchStatesProps?: SearchStateProps;
  isButton?: boolean;
  buttonProps?: ButtonProps;
}

const TableCard: React.FC<TableCardProps> = ({
  title = '',
  desc = '',
  className = '',
  children,
  isSearch = false,
  searchStatesProps,
  isButton = false,
  buttonProps
}) => {
  const hasTitle = Boolean(title);

  return (
    <div
      className={`rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] ${className}`}
    >
      {/* Header Section */}
      <div className={`flex flex-col sm:flex-row justify-between items-center px-6 py-5 gap-3`}>
        {/* Title + Desc */}
        {hasTitle ? (
          <div className="flex flex-col">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">{title}</h3>
            {desc && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{desc}</p>}
          </div>
        ) : null}

        {/* Search (left when no title, right when title exists) */}
        {!hasTitle && isSearch && searchStatesProps && (
          <input
            type="search"
            name="search"
            placeholder="Search..."
            value={searchStatesProps.search}
            onChange={(e) => searchStatesProps.setSearch(e.target.value)}
            className="flex-1 sm:flex-none rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
          />
        )}

        {/* Action Row */}
        <div
          className={`flex items-center gap-3 w-full sm:w-auto ${
            hasTitle ? '' : 'justify-between sm:justify-between'
          }`}
        >
          {/* Search Input (right when title exists) */}
          {hasTitle && isSearch && searchStatesProps && (
            <input
              type="search"
              name="search"
              placeholder="Search..."
              value={searchStatesProps.search}
              onChange={(e) => searchStatesProps.setSearch(e.target.value)}
              className="flex-1 sm:flex-none rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          )}

          {/* Button */}
          {isButton && buttonProps && (
            <Button
              variant={buttonProps.color || 'primary'}
              onClick={buttonProps.onClick}
              size={buttonProps.size || 'sm'}
            >
              {buttonProps.icon && <span className="mr-1">{buttonProps.icon}</span>}
              {buttonProps.title}
            </Button>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 border-t border-gray-100 dark:border-gray-800 sm:p-6">{children}</div>
    </div>
  );
};

export default TableCard;
