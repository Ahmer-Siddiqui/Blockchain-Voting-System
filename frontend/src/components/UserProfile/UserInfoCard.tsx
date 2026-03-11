import Badge from '@comps/ui/badge/Badge';
import { useUser } from '@context/UserContext';
import { getPollingStations } from '@utils/api_handle';
import { PollingStation } from '@utils/interfaces';
import { useEffect, useState } from 'react';

export default function UserInfoCard() {
  const { user } = useUser();

  const [isLoading, setIsLoading] = useState(false);
  const [record, setSetRecord] = useState<PollingStation>();

  const callingStationAPI = async () => {
    setIsLoading(true);
    const responseData = await getPollingStations();
    setSetRecord(responseData || {});
    setIsLoading(false);
  };

  // UseEffects
  useEffect(() => {
    if (user?.userType == 'e-officer' || user?.userType == 'e-agent') {
      callingStationAPI();
    }
  }, [user]);

  const isAdmin = user?.userType == 'admin';
  const normalUser = `${user?.firstName} ${user?.lastName}`;
  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
            Personal Information
          </h4>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Name</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                {isAdmin ? user?.name : normalUser}
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                Email address
              </p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">{user?.email}</p>
            </div>

            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Phone</p>
              <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                {' '}
                {user?.number || '-'}
              </p>
            </div>
          </div>
        </div>
      </div>
      {(user?.userType == 'e-officer' || user?.userType == 'e-agent') && (
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between mt-10">
          <div>
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
              Polling Station Information
            </h4>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
              <div>
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Name</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {isLoading ? 'Loading...' : record?.name || '-'}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Address
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {isLoading ? 'Loading...' : record?.address?.location || '-'}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                  Status
                </p>
                <Badge
                  size="sm"
                  color={
                    record?.status === 'active'
                      ? 'success'
                      : record?.status === 'inactive'
                        ? 'warning'
                        : 'error'
                  }
                >
                  {isLoading ? 'Loading...' : record?.status === 'active' ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
