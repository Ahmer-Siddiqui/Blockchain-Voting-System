import { Table, TableBody, TableCell, TableHeader, TableRow } from '@comps/ui/table';
import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import TableCard from '@comps/common/TableCard';
import { useCallback, useEffect, useState } from 'react';
import { EyeIcon, PencilIcon, PlusIcon, TrashBinIcon } from '../../icons';
import { deleteComplaint, getComplaints } from '@utils/api_handle';
import { getTextSlice } from '@utils/helper_fun';
import { Modal } from '@comps/ui/modal';
import { useModal } from '@hooks/useModal';
import Badge from '@comps/ui/badge/Badge';
import { useUser } from '@context/UserContext';
import { useNavigate } from 'react-router';
import { Link } from 'react-router-dom';

interface Complaint {
  _id: string;
  complaintTitle: string;
  description: string;
  filedBy: {
    _id: string;
    userId: {
      firstName: string;
      lastName: string;
    };
  };
  filedByRole: string | null;
  againstType: string | null;
  againstName: string | null;
  category: string;
  status: string;
  resolutionDetails: string | null;
  createdAt: string;
  updatedAt: string;
}

const tableHead: string[] = [
  'Complaint Title',
  'Description',
  'Filed By Role',
  'Against Type',
  'Category',
  'Status',
  'Action'
];

export default function ComplaintTable() {
  // States
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tableData, setTableData] = useState<Complaint[]>([]);
  const [record, setSetRecord] = useState<Complaint>();

  // Hooks
  const { isOpen, openModal, closeModal } = useModal();
  const { user } = useUser();
  const navigate = useNavigate();

  // Variables
  const TableCellClasses = 'px-5 py-4 text-gray-800 dark:text-gray-100  text-sm';

  // Basic functions
  const filteredData = useCallback(() => {
    if (!search) return tableData;
    return tableData.filter(
      (item) =>
        item.complaintTitle.toLowerCase().includes(search.toLowerCase()) ||
        (item.filedBy &&
          item.filedBy?.userId?.firstName.toLowerCase().includes(search.toLowerCase())) ||
        (item.filedBy &&
          item.filedBy?.userId?.lastName.toLowerCase().includes(search.toLowerCase())) ||
        (item.againstType && item.againstType.toLowerCase().includes(search.toLowerCase())) ||
        (item.againstType && item.againstType.toLowerCase().includes(search.toLowerCase())) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        item.status.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, tableData])();

  const handleOpenModal = (data: Complaint) => {
    setSetRecord(data);
    openModal();
  };

  // API functions
  const callingTableAPI = async () => {
    setIsLoading(true);
    const responseData = await getComplaints();
    setTableData(responseData || []);
    setIsLoading(false);
  };

  const handleDelete = async (id: string) => {
    const res = await deleteComplaint(id);
    if (res) {
      callingTableAPI();
    }
  };

  const isShowAction = (status: string) => {
    if (user?.userType == 'admin') return false;
    if (user?.userType == 'e-commissioner') return true;
    if (status == 'pending') return true;
    return false;
  };

  // UseEffects
  useEffect(() => {
    callingTableAPI();
  }, []);

  return (
    <>
      <PageMeta title="Complaint Box" description="" />
      <PageBreadcrumb pageTitle="Complaint Box" />
      <div className="space-y-6">
        <TableCard
          title=""
          desc=""
          isSearch
          searchStatesProps={{ search, setSearch }}
          isButton={
            !(user?.userType == 'admin' || user?.userType == 'e-commissioner') ? true : false
          }
          buttonProps={{
            title: 'Create Complaint Box',
            icon: <PlusIcon />,
            color: 'primary',
            size: 'sm',
            onClick: () => navigate(`/${user?.userType}/complaint-box/create`)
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
                            <span title={record.complaintTitle}>
                              {getTextSlice(record.complaintTitle, 15)}
                            </span>
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            <span title={record.description}>
                              {getTextSlice(record.description, 25)}
                            </span>
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            <span title={record.filedByRole || '-'}>{record.filedByRole}</span>
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            <span title={record.againstType || '-'}>{record.againstType}</span>
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            <span title={record.category}>{record.category}</span>
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            <Badge
                              size="sm"
                              color={
                                record.status === 'resolved'
                                  ? 'success'
                                  : record.status === 'under-investigation' ||
                                      record.status === 'pending'
                                    ? 'warning'
                                    : 'error'
                              }
                            >
                              {record.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-100 text-center flex gap-3 items-center">
                            <EyeIcon
                              className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer"
                              onClick={() => handleOpenModal(record)}
                            />
                            {isShowAction(record.status) ? (
                              <>
                                <Link
                                  to={`/${user?.userType}/complaint-box/update?id=${record?._id}`}
                                >
                                  <PencilIcon className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer" />{' '}
                                </Link>
                                {user?.userType !== 'e-commissioner' ? (
                                  <TrashBinIcon
                                    className="fill-gray-500 dark:fill-gray-400 size-4 cursor-pointer"
                                    onClick={() => handleDelete(record?._id)}
                                  />
                                ) : (
                                  <></>
                                )}
                              </>
                            ) : (
                              <></>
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
          <div className="px-2 pr-14 h-[60px] verticle-center">
            <h4 className="m-0 p-0 text-2xl font-semibold text-gray-800 dark:text-gray-300/90 h-full flex items-center">
              Complaint Information
            </h4>
          </div>
          <div className="max-h-[500px] border overflow-y-auto rounded-lg mt-3">
            {record ? (
              <div className="max-w-full overflow-x-auto">
                <div className="w-full">
                  <Table>
                    <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Complaint Title</th>
                        <TableCell className={TableCellClasses}>{record?.complaintTitle}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Description</th>
                        <TableCell className={TableCellClasses}>{record?.description}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Filed By</th>
                        <TableCell className={TableCellClasses}>
                          {record?.filedBy?.userId?.firstName +
                            ' ' +
                            record?.filedBy?.userId?.lastName || '-'}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Filed By Role</th>
                        <TableCell className={TableCellClasses}>{record?.filedByRole}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Against Type</th>
                        <TableCell className={TableCellClasses}>{record?.againstType}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Against Name</th>
                        <TableCell className={TableCellClasses}>
                          {record?.againstName || '-'}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Category</th>
                        <TableCell className={TableCellClasses}>{record?.category}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Status</th>
                        <TableCell className={TableCellClasses}>
                          <Badge
                            size="sm"
                            color={
                              record.status === 'resolved'
                                ? 'success'
                                : record.status === 'under-investigation' ||
                                    record.status === 'pending'
                                  ? 'warning'
                                  : 'error'
                            }
                          >
                            {record.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                      {record?.status == 'resolved' ? (
                        <TableRow>
                          <th className={`${TableCellClasses} border-e`}>Resolution Details</th>
                          <TableCell className={TableCellClasses}>
                            {record?.resolutionDetails}
                          </TableCell>
                        </TableRow>
                      ) : (
                        <></>
                      )}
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
    </>
  );
}
