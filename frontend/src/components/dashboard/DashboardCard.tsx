import { Link } from 'react-router-dom';

interface DashboardCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  count?: number | string;
}

const colorClasses = {
  primary: 'bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400',
  success: 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400',
  warning: 'bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
  danger: 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400',
  info: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400'
};

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  description,
  icon,
  path,
  color = 'primary',
  count
}) => {
  return (
    <Link
      to={path}
      className="group block rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-200 hover:shadow-md hover:border-brand-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-brand-500"
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-lg ${colorClasses[color]}`}
        >
          {icon}
        </div>
        {count !== undefined && (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-300">
            {count}
          </span>
        )}
      </div>
      <div className="mt-4">
        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
          {title}
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>
      </div>
      <div className="mt-4 flex items-center text-sm font-medium text-brand-600 dark:text-brand-400">
        View Details
        <svg
          className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
};

export default DashboardCard;
