import { Table, TableBody, TableCell, TableHeader, TableRow } from '@comps/ui/table';
import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import TableCard from '@comps/common/TableCard';
import { useCallback, useEffect, useState } from 'react';
import { EyeIcon, CheckCircleIcon, TrashBinIcon } from '../../icons';
import { deleteParty, getParty, updateParty } from '@utils/api_handle';
import { Modal } from '@comps/ui/modal';
import { useModal } from '@hooks/useModal';
import Badge from '@comps/ui/badge/Badge';

interface Party {
  _id: string;
  name: string;
  symbol: string;
  founder: string;
  position: [string];
  createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  approvedBy: {
    _id: string;
    firstName: string;
    lastName: string;
  } | null;
}

const tableHead: string[] = ['Name', 'Symbol', 'Founder', 'Positions', 'Action'];

export default function PartyTable() {
  // States
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tableData, setTableData] = useState<Party[]>([]);
  const [record, setRecord] = useState<Party | null>(null);

  // Hooks
  const { isOpen, openModal, closeModal } = useModal();

  // Variables
  const TableCellClasses = 'px-5 py-4 text-gray-800 dark:text-gray-100 text-sm';

  // Basic functions
  const filteredData = useCallback(() => {
    if (!search) return tableData;
    return tableData.filter(
      (item) =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.founder.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, tableData])();

  const handleOpenModal = (data: Party) => {
    setRecord(data);
    openModal();
  };

  // API functions
  const callingTableAPI = async () => {
    setIsLoading(true);
    const responseData = await getParty();
    setTableData(responseData || []);
    setIsLoading(false);
  };

  const handleStatusUpdate = async (id: string) => {
    const res = await updateParty(id);
    if (res) {
      callingTableAPI();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await deleteParty(id);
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
      <PageMeta title="Party" description="Manage Election Party" />
      <PageBreadcrumb pageTitle="Party List" />
      <div className="space-y-6">
        <TableCard
          title=""
          desc=""
          isSearch
          searchStatesProps={{ search, setSearch }}
          isButton={false}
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
                          Loading...
                        </td>
                      </TableRow>
                    ) : filteredData.length > 0 ? (
                      filteredData.map((record) => (
                        <TableRow key={record._id}>
                          <TableCell className={TableCellClasses}>{record.name}</TableCell>
                          <TableCell className={TableCellClasses}>
                            <div className="flex items-center gap-2">
                              {record.symbol && (
                                <img
                                  src={record.symbol}
                                  alt="Symbol"
                                  className="w-8 h-8 object-contain rounded-full bg-gray-100"
                                />
                              )}
                            </div>
                          </TableCell>
                          <TableCell className={TableCellClasses}>{record.founder}</TableCell>
                          <TableCell className={TableCellClasses}>
                            <div className="flex gap-2">
                              {record.position.length
                                ? record?.position.map((position, index) => (
                                    <Badge
                                      key={index}
                                      size="sm"
                                      color={position === 'NA' ? 'success' : 'warning'}
                                    >
                                      {position}
                                    </Badge>
                                  ))
                                : null}
                            </div>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-100 text-center flex gap-3 items-center">
                            <span title="View Details">
                              <EyeIcon
                                className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer hover:fill-primary-500"
                                onClick={() => handleOpenModal(record)}
                              />
                            </span>
                            {!record.approvedBy && (
                              <>
                                <button
                                  onClick={() => handleStatusUpdate(record._id)}
                                  className="text-green-500 hover:text-green-700"
                                  title="Approve"
                                >
                                  <CheckCircleIcon className="size-5" />
                                </button>
                                <TrashBinIcon
                                  className="fill-gray-500 dark:fill-gray-400 size-4 cursor-pointer"
                                  onClick={() => handleDelete(record?._id)}
                                />
                              </>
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
                          No parties found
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

      {/* Details Modal */}
      <Modal isOpen={isOpen} onClose={closeModal} className="max-w-[900px] w-full m-4">
        <div className="no-scrollbar relative w-full max-w-[950px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-5">
          <div className="px-2 pr-14 h-[60px] verticle-center">
            <h4 className="m-0 p-0 text-2xl font-semibold text-gray-800 dark:text-gray-300/90 h-full flex items-center">
              Party Details
            </h4>
          </div>
          <div className="max-h-[600px] border overflow-y-auto rounded-lg mt-3">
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
                        <th className={`${TableCellClasses} border-e`}>Symbol</th>
                        <TableCell className={TableCellClasses}>
                          {record.symbol && (
                            <img
                              src={record.symbol}
                              alt="Symbol"
                              className="w-8 h-8 object-contain rounded-full bg-gray-100"
                            />
                          )}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Founder</th>
                        <TableCell className={TableCellClasses}>{record?.founder}</TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Positions</th>
                        <TableCell className={`${TableCellClasses} flex gap-2`}>
                          {record.position.length
                            ? record?.position.map((position, index) => (
                                <Badge
                                  key={index}
                                  size="sm"
                                  color={position === 'NA' ? 'success' : 'warning'}
                                >
                                  {position}
                                </Badge>
                              ))
                            : null}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Created By</th>
                        <TableCell className={TableCellClasses}>
                          {record?.createdBy?.firstName || '-'} {record?.createdBy?.lastName || '-'}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <th className={`${TableCellClasses} border-e`}>Approved By</th>
                        <TableCell className={TableCellClasses}>
                          {record?.approvedBy?.firstName || '-'}{' '}
                          {record?.approvedBy?.lastName || '-'}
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
