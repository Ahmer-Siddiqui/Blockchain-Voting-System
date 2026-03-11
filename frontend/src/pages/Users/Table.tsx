import { Table, TableBody, TableCell, TableHeader, TableRow } from '@comps/ui/table';
import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import TableCard from '@comps/common/TableCard';
import { useCallback, useEffect, useState } from 'react';
import { EyeIcon } from '../../icons';
import {
  assigningNewEcommissionerRole,
  assigningNewElectionAgentRole,
  assigningNewPollingOfficerRole,
  generateLink,
  getUsers
} from '@utils/api_handle';
import { getTextSlice } from '@utils/helper_fun';
import Button from '@comps/ui/button/Button';
import { Modal } from '@comps/ui/modal';
import { useModal } from '@hooks/useModal';
import { toast } from 'react-toastify';
import { ShareableLink } from '@comps/ui/modal/ShareableLink';
import { useUser } from '@context/UserContext';
import { showToast } from '@utils/toastShow';

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  age: number;
  dateOfBirth: string;
  cnicNumber: string;
  address: string;
  contactNumbers: [string];
  email: string | null;
  gender: string | null;
  canVote: boolean;
  voterStationId: string | null;
  role: [string];
  createdAt: string;
  updatedAt: string;
}

const tableHead: string[] = [
  'firstName',
  'lastName',
  'email',
  'cnicNumber',
  'Role',
  'Assigning Role',
  'Action'
];

export default function UsersTable() {
  // States
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [externalLoading, setExternalLoading] = useState(false);
  const [roleLink, setRoleLink] = useState<string>('');
  const [tableData, setTableData] = useState<User[]>([]);
  const [record, setSetRecord] = useState<User>();
  const [isLinkModalOpen, setLinkModalOpen] = useState(false);

  // Hooks
  const { isOpen, openModal, closeModal } = useModal();
  const { user } = useUser();

  // Variables
  const TableCellClasses = 'px-5 py-4 text-gray-800 dark:text-gray-100  text-sm';

  // Basic functions
  const filteredData = useCallback(() => {
    if (!search) return tableData;
    return tableData.filter(
      (item) =>
        item.firstName.toLowerCase().includes(search.toLowerCase()) ||
        item.lastName.toLowerCase().includes(search.toLowerCase()) ||
        item.cnicNumber.toLowerCase().includes(search.toLowerCase()) ||
        (item.email && item.email.toLowerCase().includes(search.toLowerCase()))
    );
  }, [search, tableData])();

  const openLinkModal = useCallback(() => setLinkModalOpen(true), []);
  const closeLinkModal = useCallback(() => setLinkModalOpen(false), []);

  const handleOpenModal = (data: User) => {
    setSetRecord(data);
    openModal();
  };

  // API functions
  const callingTableAPI = async () => {
    setIsLoading(true);
    const responseData = await getUsers();
    setTableData(responseData || []);
    setIsLoading(false);
  };

  const handleAssigningRole = async (id: string) => {
    try {
      setExternalLoading(true);

      // Check if electionId exists for non-admin users
      if (user?.userType !== 'admin' && !user?.electionId) {
        toast.error('Election ID is missing');
        return;
      }

      // --- CREATE RAW PROMISE ---
      const rawPromise =
        user?.userType === 'admin'
          ? assigningNewEcommissionerRole(id)
          : user?.userType == 'e-candidate'
            ? assigningNewElectionAgentRole(id, {
                role: 'ElectionAgent',
                electionId: user?.electionId ?? ''
              })
            : assigningNewPollingOfficerRole(id, {
                role: 'PollingOfficer',
                electionId: user?.electionId ?? ''
              });

      // --- FORCE ERROR FOR NON-SUCCESS RESPONSE ---
      const wrappedPromise = rawPromise.then((res) => {
        if (!res || !res.success) {
          throw new Error('Failed'); // Makes toast.promise show ERROR
        }
        return res;
      });

      // --- ATTACH TOAST PROMISE ---
      await toast.promise(wrappedPromise, {
        pending: 'Assigning New Role...',
        success: 'Assigned successfully!',
        error: 'Error in Assigning Role'
      });

      // --- IF SUCCESS, RUN YOUR LOGIC ---
      await callingTableAPI();
    } catch (error) {
      console.log('API Error:', error);
      // No need for manual toast — toast.promise already handled it
    } finally {
      setExternalLoading(false);
    }
  };

  const handleUnAssigningRole = async (id: string) => {
    try {
      setExternalLoading(true);

      // Check if electionId exists for non-admin users
      if (user?.userType !== 'admin' && !user?.electionId) {
        showToast('error', 'Election ID is missing');
        return;
      }

      // --- CREATE RAW PROMISE ---
      const rawPromise =
        user?.userType === 'admin'
          ? assigningNewEcommissionerRole(id)
          : user?.userType == 'e-candidate'
            ? assigningNewElectionAgentRole(id, {
                role: 'ElectionAgent',
                electionId: user?.electionId ?? ''
              })
            : assigningNewPollingOfficerRole(id, {
                role: 'PollingOfficer',
                electionId: user?.electionId ?? ''
              });

      // --- FORCE ERROR FOR NON-SUCCESS RESPONSE ---
      const wrappedPromise = rawPromise.then((res) => {
        if (!res || !res.success) {
          throw new Error('Failed'); // Makes toast.promise show ERROR
        }
        return res;
      });

      // --- ATTACH TOAST PROMISE ---
      await toast.promise(wrappedPromise, {
        pending: 'UnAssigning Role...',
        success: 'UnAssigned successfully!',
        error: 'Error in UnAssigning Role'
      });

      // --- IF SUCCESS, RUN YOUR LOGIC ---
      await callingTableAPI();
    } catch (error) {
      console.log('API Error:', error);
      // No need for manual toast — toast.promise already handled it
    } finally {
      setExternalLoading(false);
    }
  };

  const handleGenerateLink = async (id: string) => {
    try {
      setExternalLoading(true);

      // --- CREATE RAW PROMISE ---
      const rawPromise = generateLink(id);

      // --- FORCE ERROR FOR NON-SUCCESS RESPONSE ---
      const wrappedPromise = rawPromise.then((res) => {
        if (!res || !res.success) {
          throw new Error('Failed'); // Makes toast.promise show ERROR
        }
        return res;
      });

      // --- ATTACH TOAST PROMISE ---
      const resp = await toast.promise(wrappedPromise, {
        pending: 'Generating Link...',
        success: 'Link Generate successfully!',
        error: 'Error in Generating Link'
      });

      // --- IF SUCCESS, RUN YOUR LOGIC ---
      setRoleLink(resp?.data);
      openLinkModal();
    } catch (error) {
      console.log('API Error:', error);
    } finally {
      setExternalLoading(false);
    }
  };

  // UseEffects
  useEffect(() => {
    callingTableAPI();
  }, []);

  return (
    <>
      <PageMeta title="Users" description="" />
      <PageBreadcrumb pageTitle="Users" />
      <div className="space-y-6">
        <TableCard title="" desc="" isSearch searchStatesProps={{ search, setSearch }}>
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
            <div className="max-w-full overflow-x-auto">
              <div className="w-full">
                <Table>
                  {/* Table Header */}
                  <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                    <TableRow>
                      {tableHead.map((tableHeadRecord: string, index: number) => (
                        <TableCell
                          isHeader
                          className="px-5 py-3 text-start font-medium text-gray-500 text-theme-xs dark:text-gray-400"
                          key={index}
                        >
                          {tableHeadRecord}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHeader>

                  {/* Table Body */}
                  <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                    {isLoading ? (
                      <TableRow>
                        <td
                          colSpan={tableHead.length}
                          className="px-5 py-6 text-center text-gray-400"
                        >
                          <span className="flex items-center justify-center gap-2">
                            <svg className="w-4 h-4 animate-spin text-gray-500" viewBox="0 0 24 24">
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
                            Loading
                          </span>
                        </td>
                      </TableRow>
                    ) : filteredData.length > 0 ? (
                      filteredData.map((record) => (
                        <TableRow key={record._id}>
                          <TableCell className={TableCellClasses}>
                            <span title={record.firstName}>
                              {getTextSlice(record.firstName, 25)}
                            </span>
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            <span title={record.lastName}>{getTextSlice(record.lastName, 20)}</span>
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            <span title={record.email || '-'}>
                              {getTextSlice(record.email || '-', 20)}
                            </span>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-100 text-sm">
                            {record.cnicNumber}
                          </TableCell>
                          <TableCell className="px-5 py-4">
                            <div className="flex flex-wrap gap-2">
                              {Array.isArray(record.role) &&
                                record.role.map((role, index) => {
                                  const roleStyles =
                                    role === 'Voter'
                                      ? 'bg-green-100 text-green-700 border border-green-200'
                                      : role === 'ElectionCommission' ||
                                          role === 'PollingOfficer' ||
                                          role === 'ElectionAgent'
                                        ? 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                                        : 'bg-red-100 text-red-700 border border-red-200';

                                  const roleIcon =
                                    role === 'Voter' ? (
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="w-3.5 h-3.5"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                      >
                                        <path d="M16.707 5.293a1 1 0 010 1.414l-7.657 7.657a1 1 0 01-1.414 0L3.293 9.707a1 1 0 011.414-1.414L8 11.586l7.293-7.293a1 1 0 011.414 0z" />
                                      </svg>
                                    ) : role === 'ElectionCommission' ||
                                      role === 'PollingOfficer' ? (
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="w-3.5 h-3.5"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path d="M12 2a10 10 0 100 20 10 10 0 000-20zM11 5h2v7h-2V5zm1 10a1.25 1.25 0 110 2.5A1.25 1.25 0 0112 15z" />
                                      </svg>
                                    ) : (
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="w-3.5 h-3.5"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path d="M12 2a10 10 0 100 20 10 10 0 000-20z" />
                                      </svg>
                                    );

                                  return (
                                    <span
                                      key={index}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${roleStyles}`}
                                    >
                                      {roleIcon}
                                      {role}
                                    </span>
                                  );
                                })}
                            </div>
                          </TableCell>
                          <TableCell className="w-1/5 px-5 py-4 text-gray-800 dark:text-gray-100">
                            {Array.isArray(record.role) &&
                            (record.role.includes('ElectionCommission') ||
                              record.role.includes('PollingOfficer') ||
                              record.role.includes('ElectionAgent')) ? (
                              <div className="relative group">
                                <button
                                  type="button"
                                  className="flex items-center gap-1.5 rounded-md border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all w-full"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-4 h-4 text-blue-500"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M12 4v16m8-8H4"
                                    />
                                  </svg>
                                  Manage Role
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-3 h-3 ml-1 text-gray-400 group-hover:rotate-180 transition-transform"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M19 9l-7 7-7-7"
                                    />
                                  </svg>
                                </button>

                                {/* dropdown */}
                                <div className="absolute hidden group-hover:block top-7 right-0 w-100 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                                  <ul className="py-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>
                                      <button
                                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 w-full text-left"
                                        onClick={() => handleGenerateLink(record?._id)}
                                        disabled={externalLoading}
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          className="w-4 h-4 text-blue-500"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z"
                                          />
                                        </svg>
                                        Generate Link
                                      </button>
                                    </li>
                                    <li>
                                      <button
                                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 w-full text-left"
                                        onClick={() => handleUnAssigningRole(record?._id)}
                                        disabled={externalLoading}
                                      >
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          className="w-4 h-4 text-red-500"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M6 18L18 6M6 6l12 12"
                                          />
                                        </svg>
                                        Remove Role
                                      </button>
                                    </li>
                                  </ul>
                                </div>
                              </div>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                type="button"
                                className="rounded-md border border-gray-300 dark:border-gray-700 px-3 py-[7px] text-xs m-0 p-0 font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all w-full"
                                startIcon={
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-4 h-4 text-blue-500"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M12 4v16m8-8H4"
                                    />
                                  </svg>
                                }
                                onClick={() => handleAssigningRole(record?._id)}
                                disabled={externalLoading}
                              >
                                Assign{' '}
                                {user?.userType === 'admin'
                                  ? 'EC'
                                  : user?.userType === 'e-commissioner'
                                    ? 'PO'
                                    : user?.userType == 'e-candidate'
                                      ? 'EA'
                                      : 'Role'}
                              </Button>
                            )}
                          </TableCell>

                          <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-100 text-center flex gap-3 items-center">
                            <EyeIcon
                              className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer"
                              onClick={() => handleOpenModal(record)}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <td
                          colSpan={tableHead.length}
                          className="px-5 py-6 text-center text-gray-400"
                        >
                          No results found
                        </td>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </TableCard>
      </div>

      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[950px] m-4">
        <div className="no-scrollbar relative w-full max-w-[950px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-5">
          <div className="px-2 pr-14 h-[50px] verticle-center">
            <h4 className="m-0 p-0 text-2xl font-semibold text-gray-800 dark:text-gray-300/90 h-full flex items-center">
              User Information
            </h4>
          </div>
          <div className="max-h-[400px] overflow-y-auto rounded-lg mt-3">
            {record ? (
              <>
                <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex flex-col items-center w-full gap-6 xl:flex-row">
                      <div className="w-20 h-20 overflow-hidden border border-gray-200 rounded-full dark:border-gray-800">
                        <img src="/images/user/owner.jpg" alt="user" />
                      </div>
                      <div className="order-3 xl:order-2">
                        <h4 className="mb-2 text-lg font-semibold text-center text-gray-800 dark:text-white/90 xl:text-left">
                          {record?.firstName} {record?.lastName}
                        </h4>
                        <div className="flex flex-col items-center gap-1 text-center xl:flex-row xl:gap-3 xl:text-left">
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {record?.gender}
                          </p>
                          <div className="hidden h-3.5 w-px bg-gray-300 dark:bg-gray-700 xl:block"></div>
                          <div className="flex flex-wrap gap-2">
                            {Array.isArray(record.role) &&
                              record.role.map((role, index) => {
                                const roleStyles =
                                  role === 'Voter'
                                    ? 'bg-green-100 text-green-700 border border-green-200'
                                    : role === 'ElectionCommission' ||
                                        role === 'PollingOfficer' ||
                                        role === 'ElectionAgent'
                                      ? 'bg-yellow-100 text-yellow-700 border border-yellow-200'
                                      : 'bg-red-100 text-red-700 border border-red-200';

                                const roleIcon =
                                  role === 'Voter' ? (
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="w-3.5 h-3.5"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path d="M16.707 5.293a1 1 0 010 1.414l-7.657 7.657a1 1 0 01-1.414 0L3.293 9.707a1 1 0 011.414-1.414L8 11.586l7.293-7.293a1 1 0 011.414 0z" />
                                    </svg>
                                  ) : role === 'ElectionCommission' || role === 'PollingOfficer' ? (
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="w-3.5 h-3.5"
                                      fill="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M12 2a10 10 0 100 20 10 10 0 000-20zM11 5h2v7h-2V5zm1 10a1.25 1.25 0 110 2.5A1.25 1.25 0 0112 15z" />
                                    </svg>
                                  ) : (
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="w-3.5 h-3.5"
                                      fill="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M12 2a10 10 0 100 20 10 10 0 000-20z" />
                                    </svg>
                                  );

                                return (
                                  <span
                                    key={index}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${roleStyles}`}
                                  >
                                    {roleIcon}
                                    {role}
                                  </span>
                                );
                              })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-10 2xl:gap-x-32">
                      <div>
                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                          Age
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {record?.age}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                          Date Of Birth
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {new Date(record?.dateOfBirth).toLocaleString()}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                          cnic Number
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {record?.cnicNumber}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                          Email
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {record?.email || '-'}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                          Contact Numbers
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {record?.contactNumbers.join(',') || '-'}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                          Eligible for Vote?
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {record?.canVote ? 'Yes' : 'No'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <></>
            )}
          </div>
        </div>
      </Modal>

      <ShareableLink link={roleLink} isOpen={isLinkModalOpen} onClose={closeLinkModal} />
    </>
  );
}
