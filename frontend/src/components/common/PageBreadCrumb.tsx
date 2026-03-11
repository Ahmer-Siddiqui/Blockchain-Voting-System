import { useUser } from '@context/UserContext';
import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  path: string;
  name: string;
}

interface BreadcrumbProps {
  pageTitle: string;
  nestedTitles?: BreadcrumbItem[];
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({ pageTitle, nestedTitles = [] }) => {
  const { user } = useUser();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">{pageTitle}</h2>

      <nav>
        <ol className="flex items-center gap-1.5 text-sm">
          <li>
            <Link
              className="inline-flex items-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              to={`/${user?.userType}/dashboard`}
            >
              Dashboard
              <svg
                className="stroke-current"
                width="17"
                height="16"
                viewBox="0 0 17 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </li>

          {nestedTitles.length > 0 ? (
            nestedTitles.map((item, index) => (
              <li
                key={index}
                className={`inline-flex items-center ${
                  index === nestedTitles.length - 1
                    ? 'text-gray-800 dark:text-white/90'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {index < nestedTitles.length - 1 ? (
                  <>
                    <Link
                      to={item.path}
                      className="hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                    >
                      {item.name}
                    </Link>
                    <svg
                      className="mx-1 stroke-current"
                      width="17"
                      height="16"
                      viewBox="0 0 17 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </>
                ) : (
                  <span>{item.name}</span>
                )}
              </li>
            ))
          ) : (
            <li className="text-gray-800 dark:text-white/90">{pageTitle}</li>
          )}
        </ol>
      </nav>
    </div>
  );
};

export default PageBreadcrumb;
