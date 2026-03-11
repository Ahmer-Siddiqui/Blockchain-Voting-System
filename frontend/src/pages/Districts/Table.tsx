import { Table, TableBody, TableCell, TableHeader, TableRow } from '@comps/ui/table';
import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import TableCard from '@comps/common/TableCard';
import { useCallback, useEffect, useState } from 'react';
import { EyeIcon, PencilIcon, PlusIcon, TrashBinIcon } from '../../icons';
import { deleteDistrict, getDistricts } from '@utils/api_handle';
import { getTextSlice } from '@utils/helper_fun';
import { Modal } from '@comps/ui/modal';
import { useModal } from '@hooks/useModal';
import { useUser } from '@context/UserContext';
import { useNavigate } from 'react-router';
import { Link } from 'react-router-dom';

interface District {
  _id: string;
  name: string;
  city: string;
  createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

const tableHead: string[] = ['Name', 'City', 'Created By', 'Action'];

export default function DistrictTable() {
  // States
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tableData, setTableData] = useState<District[]>([]);
  const [record, setSetRecord] = useState<District>();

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
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.createdBy.firstName.toLowerCase().includes(search.toLowerCase()) ||
        item.createdBy.lastName.toLowerCase().includes(search.toLowerCase()) ||
        item.city.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, tableData])();

  const handleOpenModal = (data: District) => {
    setSetRecord(data);
    openModal();
  };

  // API functions
  const callingTableAPI = async () => {
    setIsLoading(true);
    const responseData = await getDistricts();
    setTableData(responseData || []);
    setIsLoading(false);
  };

  const handleDelete = async (id: string) => {
    const res = await deleteDistrict(id);
    if (res) {
      callingTableAPI();
    }
  };

  // UseEffects
  useEffect(() => {
    callingTableAPI();
  }, []);

  return (
    <>
      <PageMeta title="Districts" description="" />
      <PageBreadcrumb pageTitle="Districts" />
      <div className="space-y-6">
        <TableCard
          title=""
          desc=""
          isSearch
          searchStatesProps={{ search, setSearch }}
          isButton={user?.userType !== 'admin' ? true : false}
          buttonProps={{
            title: 'Creatte District',
            icon: <PlusIcon />,
            color: 'primary',
            size: 'sm',
            onClick: () => navigate(`/${user?.userType}/districts/create`)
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
                            <span title={record.name}>{getTextSlice(record.name, 25)}</span>
                          </TableCell>
                          <TableCell className={TableCellClasses}>{record.city}</TableCell>
                          <TableCell className={TableCellClasses}>
                            {`${record.createdBy?.firstName || '-'} ${record.createdBy?.lastName || '-'}`}
                          </TableCell>
                          <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-100 text-center flex gap-3 items-center">
                            <EyeIcon
                              className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer"
                              onClick={() => handleOpenModal(record)}
                            />
                            {user?.userType !== 'admin' ? (
                              <>
                                <Link to={`/${user?.userType}/districts/update?id=${record?._id}`}>
                                  <PencilIcon className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer" />{' '}
                                </Link>
                                <TrashBinIcon
                                  className="fill-gray-500 dark:fill-gray-400 size-4 cursor-pointer"
                                  onClick={() => handleDelete(record?._id)}
                                />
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
              District Information
            </h4>
          </div>
          <div className="max-h-[500px] border overflow-y-auto rounded-lg mt-3">
            {record ? (
              <div className="max-w-full overflow-x-auto">
                <div className="w-full">
                  <Table>
                    <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Name</th>
                        <TableCell className={TableCellClasses}>{record?.name}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>City</th>
                        <TableCell className={TableCellClasses}>{record?.city}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Created By</th>
                        <TableCell className={TableCellClasses}>
                          {record?.createdBy?.firstName || '-'} {record?.createdBy?.lastName || '-'}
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
    </>
  );
}
