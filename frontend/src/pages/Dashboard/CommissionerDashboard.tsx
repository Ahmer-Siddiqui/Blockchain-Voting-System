import PageMeta from '../../components/common/PageMeta';
import DashboardCard from '../../components/dashboard/DashboardCard';
import { useUser } from '../../context/UserContext';
import {
  BoxCubeIcon,
  GroupIcon,
  ShootingStarIcon,
  UserIcon,
  MapIcon,
  BoxIcon,
  UserCircleIcon,
  ListIcon,
  EnvelopeIcon
} from '../../icons';

export default function CommissionerDashboard() {
  const { user } = useUser();

  const dashboardModules = [
    {
      title: 'Elections',
      description: 'View and monitor ongoing elections',
      icon: <BoxCubeIcon className="h-6 w-6" />,
      path: '/e-commissioner/elections',
      color: 'primary' as const
    },
    {
      title: 'Users',
      description: 'Manage registered users and their roles',
      icon: <GroupIcon className="h-6 w-6" />,
      path: '/e-commissioner/users',
      color: 'info' as const
    },
    {
      title: 'Party',
      description: 'View and approve political parties',
      icon: <ShootingStarIcon className="h-6 w-6" />,
      path: '/e-commissioner/party',
      color: 'warning' as const
    },
    {
      title: 'Candidates',
      description: 'Review and approve election candidates',
      icon: <UserIcon className="h-6 w-6" />,
      path: '/e-commissioner/candidates',
      color: 'success' as const
    },
    {
      title: 'Districts',
      description: 'Manage electoral districts and boundaries',
      icon: <MapIcon className="h-6 w-6" />,
      path: '/e-commissioner/districts',
      color: 'danger' as const
    },
    {
      title: 'Polling Stations',
      description: 'Setup and manage polling stations',
      icon: <BoxIcon className="h-6 w-6" />,
      path: '/e-commissioner/polling-station',
      color: 'info' as const
    },
    {
      title: 'Polling Officers',
      description: 'Assign and manage polling officers',
      icon: <UserCircleIcon className="h-6 w-6" />,
      path: '/e-commissioner/polling-officer',
      color: 'primary' as const
    },
    {
      title: 'Voters',
      description: 'Verify and manage voter registrations',
      icon: <ListIcon className="h-6 w-6" />,
      path: '/e-commissioner/voters',
      color: 'success' as const
    },
    {
      title: 'Complaint Box',
      description: 'Review and resolve election complaints',
      icon: <EnvelopeIcon className="h-6 w-6" />,
      path: '/e-commissioner/complaint-box',
      color: 'warning' as const
    }
  ];

  return (
    <>
      <PageMeta
        title="Commissioner Dashboard"
        description="Election Commissioner Dashboard - Oversee election operations"
      />

      {/* Welcome Section */}
      <div className="mb-6 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Welcome, Commissioner {user?.firstName || ''}!</h1>
        <p className="mt-1 text-blue-100">
          Oversee and manage election operations. Monitor all election-related activities.
        </p>
      </div>

      {/* Dashboard Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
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

      {/* Quick Stats Section */}
      <div className="mt-8">
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/e-commissioner/districts/create"
            className="inline-flex items-center rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 transition-colors"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add District
          </a>
          <a
            href="/e-commissioner/polling-station/create"
            className="inline-flex items-center rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Polling Station
          </a>
          <a
            href="/e-commissioner/candidates"
            className="inline-flex items-center rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Review Candidates
          </a>
        </div>
      </div>
    </>
  );
}
