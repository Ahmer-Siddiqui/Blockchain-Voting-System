import PageMeta from '../../components/common/PageMeta';
import DashboardCard from '../../components/dashboard/DashboardCard';
import { useUser } from '../../context/UserContext';
import { ListIcon, EnvelopeIcon } from '../../icons';

export default function OfficerDashboard() {
  const { user } = useUser();

  const dashboardModules = [
    {
      title: 'Voters',
      description: 'Verify voter identities and manage voter registrations',
      icon: <ListIcon className="h-6 w-6" />,
      path: '/e-officer/voters',
      color: 'success' as const
    },
    {
      title: 'Complaint Box',
      description: 'Submit and track election-related complaints',
      icon: <EnvelopeIcon className="h-6 w-6" />,
      path: '/e-officer/complaint-box',
      color: 'warning' as const
    }
  ];

  return (
    <>
      <PageMeta
        title="Officer Dashboard"
        description="Election Officer Dashboard - Manage voting operations"
      />

      {/* Welcome Section */}
      <div className="mb-6 rounded-xl bg-gradient-to-r from-green-500 to-green-600 p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Welcome, Officer {user?.firstName || ''}!</h1>
        <p className="mt-1 text-green-100">
          Manage voter verification and handle complaints at your polling station.
        </p>
      </div>

      {/* Dashboard Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:gap-6">
        {dashboardModules.map((module) => (
          <DashboardCard
            key={module.title}
            title={module.title}
            description={module.description}
            icon={module.icon}
            path={module.path}
            color={module.color}
          />
        ))}
      </div>

      {/* Officer Instructions */}
      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
          Officer Responsibilities
        </h2>
        <ul className="space-y-3">
          <li className="flex items-start">
            <svg
              className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-gray-600 dark:text-gray-300">
              Verify voter identity using official documents before allowing them to vote
            </span>
          </li>
          <li className="flex items-start">
            <svg
              className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-gray-600 dark:text-gray-300">
              Report any irregularities or complaints immediately through the complaint box
            </span>
          </li>
          <li className="flex items-start">
            <svg
              className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-gray-600 dark:text-gray-300">
              Maintain order and fairness throughout the voting process
            </span>
          </li>
        </ul>
      </div>

      {/* Quick Actions */}
      <div className="mt-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/e-officer/voters"
            className="inline-flex items-center rounded-lg bg-green-500 px-4 py-2 text-sm font-medium text-white hover:bg-green-600 transition-colors"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
            Verify Voters
          </a>
          <a
            href="/e-officer/complaint-box/create"
            className="inline-flex items-center rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Submit Complaint
          </a>
        </div>
      </div>
    </>
  );
}
