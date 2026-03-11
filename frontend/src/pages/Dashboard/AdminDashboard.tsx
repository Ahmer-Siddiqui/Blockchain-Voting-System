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

export default function AdminDashboard() {
  const { user } = useUser();

  const dashboardModules = [
    {
      title: 'Elections',
      description: 'Manage all elections, create new ones and monitor progress',
      icon: <BoxCubeIcon className="h-6 w-6" />,
      path: '/admin/elections',
      color: 'primary' as const
    },
    {
      title: 'Users',
      description: 'View and manage all registered users in the system',
      icon: <GroupIcon className="h-6 w-6" />,
      path: '/admin/users',
      color: 'info' as const
    },
    {
      title: 'Party',
      description: 'Manage political parties and their details',
      icon: <ShootingStarIcon className="h-6 w-6" />,
      path: '/admin/party',
      color: 'warning' as const
    },
    {
      title: 'Candidates',
      description: 'View and manage election candidates',
      icon: <UserIcon className="h-6 w-6" />,
      path: '/admin/candidates',
      color: 'success' as const
    },
    {
      title: 'Districts',
      description: 'Manage electoral districts and constituencies',
      icon: <MapIcon className="h-6 w-6" />,
      path: '/admin/districts',
      color: 'danger' as const
    },
    {
      title: 'Polling Stations',
      description: 'Manage polling station locations and details',
      icon: <BoxIcon className="h-6 w-6" />,
      path: '/admin/polling-station',
      color: 'info' as const
    },
    {
      title: 'Polling Officers',
      description: 'Manage polling officers and their assignments',
      icon: <UserCircleIcon className="h-6 w-6" />,
      path: '/admin/polling-officer',
      color: 'primary' as const
    },
    {
      title: 'Voters',
      description: 'View and manage registered voters',
      icon: <ListIcon className="h-6 w-6" />,
      path: '/admin/voters',
      color: 'success' as const
    },
    {
      title: 'Complaint Box',
      description: 'Review and respond to submitted complaints',
      icon: <EnvelopeIcon className="h-6 w-6" />,
      path: '/admin/complaint-box',
      color: 'warning' as const
    }
  ];

  return (
    <>
      <PageMeta title="Admin Dashboard" description="Admin Dashboard - Manage all election modules" />

      {/* Welcome Section */}
      <div className="mb-6 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold">Welcome back, {user?.firstName || 'Admin'}!</h1>
        <p className="mt-1 text-brand-100">
          Manage your election system from the admin dashboard. Access all modules below.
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
            href="/admin/elections/create"
            className="inline-flex items-center rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 transition-colors"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Election
          </a>
          <a
            href="/admin/admins"
            className="inline-flex items-center rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
              />
            </svg>
            Manage Admins
          </a>
        </div>
      </div>
    </>
  );
}
