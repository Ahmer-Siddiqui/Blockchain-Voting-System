import PageMeta from '../../components/common/PageMeta';
import DashboardCard from '../../components/dashboard/DashboardCard';
import { useUser } from '../../context/UserContext';
import { PencilIcon, GroupIcon, TaskIcon, EnvelopeIcon, LockIcon } from '../../icons';

export default function CandidateDashboard() {
  const { user } = useUser();
  const isApproved = user?.approved;

  const dashboardModules = [
    {
      title: 'Update Documents',
      description: 'Upload and update your candidate documents and profile',
      icon: <PencilIcon className="h-6 w-6" />,
      path: '/e-candidate/profile-update',
      color: 'primary' as const,
      isLocked: !isApproved,
      lockMessage: 'Complete your registration first'
    },
    {
      title: 'Users',
      description: 'View users associated with your campaign',
      icon: <GroupIcon className="h-6 w-6" />,
      path: '/e-candidate/users',
      color: 'info' as const,
      isLocked: !isApproved,
      lockMessage: 'Available after approval'
    },
    {
      title: 'Polling Agents',
      description: 'Manage your polling agents across stations',
      icon: <TaskIcon className="h-6 w-6" />,
      path: '/e-candidate/polling-agent',
      color: 'success' as const,
      isLocked: !isApproved,
      lockMessage: 'Available after approval'
    },
    {
      title: 'Complaint Box',
      description: 'Submit and track election-related complaints',
      icon: <EnvelopeIcon className="h-6 w-6" />,
      path: '/e-candidate/complaint-box',
      color: 'warning' as const,
      isLocked: false
    }
  ];

  return (
    <>
      <PageMeta
        title="Candidate Dashboard"
        description="Election Candidate Dashboard - Manage your candidacy"
      />

      {/* Welcome Section */}
      <div className="mb-6 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              Welcome, {user?.firstName} {user?.lastName}!
            </h1>
            <p className="mt-1 text-indigo-100">
              Manage your candidacy and campaign activities from your dashboard.
            </p>
          </div>
          <div
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              isApproved
                ? 'bg-green-500/20 text-green-100'
                : 'bg-yellow-500/20 text-yellow-100'
            }`}
          >
            {isApproved ? '✓ Approved Candidate' : '⏳ Pending Approval'}
          </div>
        </div>
      </div>

      {/* Approval Status Alert */}
      {!isApproved && (
        <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-900/20">
          <div className="flex">
            <svg
              className="h-5 w-5 text-yellow-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                Pending Approval
              </h3>
              <p className="mt-1 text-sm text-yellow-700 dark:text-yellow-300">
                Your candidacy is under review. Some features are locked until your application is
                approved by the Election Commission.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Dashboard Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:gap-6">
        {dashboardModules.map((module) => (
          <div key={module.title} className="relative">
            {module.isLocked ? (
              <div className="group block rounded-xl border border-gray-200 bg-white p-6 opacity-60 dark:border-gray-700 dark:bg-gray-800">
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-400 dark:bg-gray-700">
                    {module.icon}
                  </div>
                  <LockIcon className="h-5 w-5 text-red-400" />
                </div>
                <div className="mt-4">
                  <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">
                    {module.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
                    {module.lockMessage}
                  </p>
                </div>
              </div>
            ) : (
              <DashboardCard
                title={module.title}
                description={module.description}
                icon={module.icon}
                path={module.path}
                color={module.color}
              />
            )}
          </div>
        ))}
      </div>

      {/* Candidate Information */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Next Steps */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
            {isApproved ? 'Your Campaign' : 'Next Steps'}
          </h2>
          {isApproved ? (
            <ul className="space-y-3">
              <li className="flex items-start">
                <svg
                  className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-indigo-500"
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
                  Assign polling agents to monitor voting stations
                </span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-indigo-500"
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
                  Keep your profile and documents updated
                </span>
              </li>
              <li className="flex items-start">
                <svg
                  className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-indigo-500"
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
                  Report any election irregularities through the complaint box
                </span>
              </li>
            </ul>
          ) : (
            <ul className="space-y-3">
              <li className="flex items-start">
                <span className="mr-3 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300">
                  1
                </span>
                <span className="text-gray-600 dark:text-gray-300">
                  Complete your candidate registration form
                </span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300">
                  2
                </span>
                <span className="text-gray-600 dark:text-gray-300">
                  Upload all required documents (ID, nomination form, etc.)
                </span>
              </li>
              <li className="flex items-start">
                <span className="mr-3 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300">
                  3
                </span>
                <span className="text-gray-600 dark:text-gray-300">
                  Wait for Election Commission approval
                </span>
              </li>
            </ul>
          )}
        </div>

        {/* Quick Stats */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
            Campaign Overview
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
              <p
                className={`mt-1 text-lg font-semibold ${
                  isApproved
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-yellow-600 dark:text-yellow-400'
                }`}
              >
                {isApproved ? 'Approved' : 'Pending'}
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400">Polling Agents</p>
              <p className="mt-1 text-lg font-semibold text-gray-900 dark:text-white">
                {isApproved ? '—' : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/e-candidate/profile"
            className="inline-flex items-center rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600 transition-colors"
          >
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            View Profile
          </a>
          <a
            href="/e-candidate/complaint-box/create"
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
