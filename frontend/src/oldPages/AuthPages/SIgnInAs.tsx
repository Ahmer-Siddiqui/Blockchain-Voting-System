import { Link } from 'react-router-dom';
import { UserCircleIcon } from '../../icons';
import PageMeta from '../../components/common/PageMeta';

export default function SignInAs() {
  const roles = [
    {
      label: 'Login as Admin',
      path: '/admin/login',
      icon: <UserCircleIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
    },
    {
      label: 'Login as Election Commissioner',
      path: '/e-commissioner/login',
      icon: <UserCircleIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
    },
    {
      label: 'Login as Election Officer',
      path: '/e-officer/login',
      icon: <UserCircleIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
    },
    {
      label: 'Login as Election Candidate',
      path: '/e-candidate/login',
      icon: <UserCircleIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
    },
    {
      label: 'Login as Election Agent',
      path: '/e-agent/login',
      icon: <UserCircleIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
    }
  ];

  return (
    <>
      <PageMeta title="Sign In | Voting D-App Dashboard" description="" />
      <div
        className="
          flex flex-col flex-1 min-h-screen
          bg-gray-50 dark:bg-gray-900
          text-gray-900 dark:text-white
          transition-colors duration-300
        "
      >
        {/* Center Card */}
        <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
          <div
            className="
              bg-white/80 dark:bg-white/10 
              border border-gray-200 dark:border-gray-800 
              shadow-xl rounded-2xl p-8
              backdrop-blur-sm transition-all duration-300
            "
          >
            {/* Title */}
            <div className="mb-8 text-center">
              <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white sm:text-title-md">
                Sign In As
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Choose your role to continue
              </p>
            </div>

            {/* Role Buttons */}
            <ul className="flex flex-col gap-4">
              {roles.map(({ label, path, icon: Icon }) => (
                <li key={label}>
                  <Link
                    to={path}
                    className="
                      flex items-center justify-between w-full px-5 py-3
                      rounded-xl border bg-gray-50 hover:bg-gray-100
                      dark:bg-white/5 dark:hover:bg-white/10
                      border-gray-200 dark:border-gray-800
                      transition-all duration-200
                      group shadow-sm hover:shadow-md
                    "
                  >
                    <div className="flex items-center gap-3">
                      {Icon ? Icon : null}
                      <span
                        className="
                          text-base font-medium text-gray-800 dark:text-white
                          group-hover:text-brand-500
                          transition
                        "
                      >
                        {label}
                      </span>
                    </div>
                    <span
                      className="
                        text-gray-400 dark:text-gray-500
                        group-hover:text-brand-500
                        transition
                      "
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom Note */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Need help?{' '}
              <Link
                to="/contact"
                className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
              >
                Contact Support
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
