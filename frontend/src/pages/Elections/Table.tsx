import { Table, TableBody, TableCell, TableHeader, TableRow } from '@comps/ui/table';
import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import TableCard from '@comps/common/TableCard';
import Badge from '@comps/ui/badge/Badge';
import { useCallback, useEffect, useState } from 'react';
import { DownloadIcon, EyeIcon, PencilIcon, PlusIcon, TrashBinIcon } from '../../icons';
import { useNavigate } from 'react-router';
import { deleteElection, getElections, updateElectionStatus } from '@utils/api_handle';
import { formatDateToDMY, formatTimeToHMS, getTextSlice } from '@utils/helper_fun';
import { generateElectionResultPDF } from '@utils/pdfGenerator';
import { Modal } from '@comps/ui/modal';
import { useModal } from '@hooks/useModal';
import { Link } from 'react-router-dom';
import { useUser } from '@context/UserContext';
import Select from '@comps/form/Select';
import ButtonLoader from '@comps/ui/button/ButtonLoader';
import { showToast } from '@utils/toastShow';

interface Election {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  status: string;
  createdBy: {
    _id: string;
    name: string;
  };
  approvedBy: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

const tableHead: string[] = ['Name', 'description', 'Date', 'Time', 'Status', 'Action'];

const electionStatuses: Array<{ label: string; value: string }> = [
  { label: 'Running', value: 'running' },
  { label: 'Paused', value: 'paused' },
  { label: 'Completed', value: 'completed' },
  { label: 'Suspended', value: 'suspended' }
];

export default function ElectionTable() {
  const [search, setSearch] = useState('');
  const [electionStatus, setElectionStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [record, setRecord] = useState<Election | null>(null);
  const [tableData, setTableData] = useState<Election[]>([]);

  // Hooks
  const navigate = useNavigate();
  const { isOpen, openModal, closeModal } = useModal();
  const { user } = useUser();

  // Variables
  const TableCellClasses = 'px-5 py-4 text-gray-800 dark:text-gray-100  text-sm';

  const filteredData = useCallback(() => {
    if (!search) return tableData;
    return tableData.filter(
      (item) =>
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.status.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, tableData])();

  const handleCloseModal = () => {
    setRecord(null);
    setStatusModalOpen(false);
  };
  const handleOpenModal = (record: Election) => {
    setRecord(record);
    setStatusModalOpen(true);
  };

  const handleModalOpen = (record: Election) => {
    setRecord(record);
    openModal();
  };

  const downloadPdf = async () => {
    setStatusLoading(true);
    const pdfGenerated = await generateElectionResultPDF();
    if (!pdfGenerated) {
      showToast('error', 'Failed to generate election result PDF');
      setStatusLoading(false);
      return;
    }
    showToast('success', 'Election result PDF downloaded successfully');
    setStatusLoading(false);
  };

  const hanldeUpdateStatus = async () => {
    setStatusLoading(true);
    let reinitialize = false;
    if (
      record?.status == 'running' &&
      (electionStatus === 'completed' || electionStatus === 'suspended')
    ) {
      const pdfGenerated = await generateElectionResultPDF();
      if (!pdfGenerated) {
        showToast('error', 'Failed to generate election result PDF');
        setStatusLoading(false);
        return;
      }
      reinitialize = true;
      showToast('success', 'Election result PDF downloaded successfully');
    }
    await updateElectionStatus(electionStatus || 'paused', record?._id || '', reinitialize);
    setStatusLoading(false);
    handleCloseModal();
    callingTableAPI();
  };

  const handleDelete = async (id: string) => {
    const res = await deleteElection(id);
    if (res) {
      callingTableAPI();
    }
  };

  const callingTableAPI = async () => {
    setIsLoading(true);
    const responseData = await getElections();
    setTableData(responseData || []);
    setIsLoading(false);
  };

  useEffect(() => {
    callingTableAPI();
  }, []);

  return (
    <>
      <PageMeta title="Elections" description="" />
      <PageBreadcrumb pageTitle="Elections" />
      <div className="space-y-6">
        <TableCard
          title=""
          desc=""
          isSearch
          searchStatesProps={{ search, setSearch }}
          isButton={user?.userType === 'admin' ? true : false}
          buttonProps={{
            title: 'Create Election',
            icon: <PlusIcon />,
            color: 'primary',
            size: 'sm',
            onClick: () => navigate(`/${user?.userType}/elections/create`)
          }}
        >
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
                          className="px-5 py-3 text-center font-medium text-gray-500 text-theme-xs dark:text-gray-400"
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
                          <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-100">
                            <span title={record.title}>{getTextSlice(record.title, 25)}</span>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-100">
                            <span title={record.description}>
                              {getTextSlice(record.description, 20)}
                            </span>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-gray-500 dark:text-gray-400">
                            {formatDateToDMY(new Date(record.startDate))}
                          </TableCell>
                          <TableCell className="px-5 py-4 text-gray-500 dark:text-gray-400">
                            {formatTimeToHMS(new Date(record.startTime))} -{' '}
                            {formatTimeToHMS(new Date(record.endTime))}
                          </TableCell>
                          <TableCell className="px-5 py-4">
                            {record?.approvedBy ? (
                              <Badge
                                size="sm"
                                color={
                                  record.status === 'running'
                                    ? 'success'
                                    : record.status === 'paused'
                                      ? 'warning'
                                      : 'error'
                                }
                              >
                                {record.status}
                              </Badge>
                            ) : (
                              <Badge size="sm" color={'warning'}>
                                {'In-Reivew'}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-100 text-center flex gap-3 items-center">
                            <EyeIcon
                              className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer"
                              onClick={() => handleModalOpen(record)}
                            />
                            {record?.approvedBy && (record.status == "completed" || record.status == "suspended") ? 
                            <DownloadIcon
                              className="fill-gray-500 dark:fill-gray-400 size-4 cursor-pointer"
                              onClick={() => downloadPdf()}
                            />
                            :
                            <></>
                            }
                            {user?.userType === 'admin' ? (
                              <AdminAction
                                {...{
                                  link: `/${user?.userType}/elections/update?id=${record?._id}`,
                                  handleDelete: () => handleDelete(record?._id),
                                  isHide: record?.approvedBy ? true : false
                                }}
                              />
                            ) : (
                              <ECommissionerAction
                                {...{ handleChangeStatus: () => handleOpenModal(record) }}
                              />
                            )}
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
              Election Information
            </h4>
          </div>
          <div className="max-h-[400px] overflow-y-auto rounded-lg mt-3 border">
            {record ? (
              <div className="max-w-full overflow-x-auto">
                <div className="w-full">
                  <Table>
                    <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Title</th>
                        <TableCell className={TableCellClasses}>{record?.title}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Description</th>
                        <TableCell className={TableCellClasses}>{record?.description}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Date</th>
                        <TableCell className={TableCellClasses}>
                          {formatDateToDMY(new Date(record.startDate)) || '-'}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Time</th>
                        <TableCell className={TableCellClasses}>
                          {formatTimeToHMS(new Date(record.startTime))} -{' '}
                          {formatTimeToHMS(new Date(record.endTime))}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Status</th>
                        <TableCell className={TableCellClasses}>
                          {record?.approvedBy ? (
                            <Badge
                              size="sm"
                              color={
                                record.status === 'running'
                                  ? 'success'
                                  : record.status === 'paused'
                                    ? 'warning'
                                    : 'error'
                              }
                            >
                              {record.status}
                            </Badge>
                          ) : (
                            <Badge size="sm" color={'warning'}>
                              {'In-Reivew'}
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Created By</th>
                        <TableCell className={TableCellClasses}>
                          {record?.createdBy?.name}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Approved By</th>
                        <TableCell className={TableCellClasses}>
                          {record?.approvedBy?.firstName || '- '}{' '}
                          {record?.approvedBy?.lastName || '- '}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>
            ) : (
              <></>
            )}
          </div>
        </div>
      </Modal>

      <Modal isOpen={statusModalOpen} onClose={handleCloseModal} className="max-w-[450px] m-4">
        <div className="no-scrollbar relative w-full max-w-[950px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-5">
          <div className="px-2 pr-14 h-[50px] verticle-center">
            <h4 className="m-0 p-0 text-2xl font-semibold text-gray-800 dark:text-gray-300/90 h-full flex items-center">
              Update Election Status
            </h4>
          </div>
          <div className="max-h-[400px] overflow-y-auto rounded-lg mt-3">
            <div className="col-span-2 lg:col-span-1">
              <Select
                options={electionStatuses}
                defaultValue={record?.status}
                onChange={(e) => {
                  setElectionStatus(e);
                }}
              />
              <ButtonLoader
                className="w-full mt-4"
                loading={statusLoading}
                loadingTitle={'submitting...'}
                btnClick={hanldeUpdateStatus}
              />
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}

const AdminAction = ({
  link,
  handleDelete,
  isHide
}: {
  link: string;
  handleDelete: () => void;
  isHide: boolean;
}) => {
  if (isHide) return null;
  return (
    <>
      <Link to={link}>
        <PencilIcon className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer" />{' '}
      </Link>
      <TrashBinIcon
        className="fill-gray-500 dark:fill-gray-400 size-4 cursor-pointer"
        onClick={handleDelete}
      />
    </>
  );
};

const ECommissionerAction = ({ handleChangeStatus }: { handleChangeStatus: () => void }) => {
  return (
    <>
      <PencilIcon
        className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer"
        onClick={handleChangeStatus}
      />
    </>
  );
};
