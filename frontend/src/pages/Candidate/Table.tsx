import { Table, TableBody, TableCell, TableHeader, TableRow } from '@comps/ui/table';
import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import TableCard from '@comps/common/TableCard';
import { useCallback, useEffect, useState } from 'react';
import { EyeIcon, CheckCircleIcon, CloseIcon } from '../../icons'; // Assuming these icons exist or I will use text
import { getCandidates, updateCandidateStatus } from '@utils/api_handle';
import { Modal } from '@comps/ui/modal';
import { useModal } from '@hooks/useModal';
import Badge from '@comps/ui/badge/Badge';
import { Candidate } from '@utils/interfaces';
import Button from '@comps/ui/button/Button';
import Label from '@comps/form/Label';
import InputField from '@comps/form/input/InputField';
import { showToast } from '@utils/toastShow';
import { useUser } from '@context/UserContext';

const tableHead: string[] = ['Name', 'Party', 'CNIC', 'Status', 'Action'];

export default function CandidateTable() {
  // States
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tableData, setTableData] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  // Hooks
  const { user } = useUser();
  const { isOpen, openModal, closeModal } = useModal();
  const {
    isOpen: isRejectOpen,
    openModal: openRejectModal,
    closeModal: closeRejectModal
  } = useModal();

  // Variables
  const TableCellClasses = 'px-5 py-4 text-gray-800 dark:text-gray-100 text-sm';

  // Basic functions
  const filteredData = useCallback(() => {
    if (!search) return tableData;
    return tableData.filter(
      (item) =>
        item.userId.firstName.toLowerCase().includes(search.toLowerCase()) ||
        item.userId.lastName.toLowerCase().includes(search.toLowerCase()) ||
        item.party.toLowerCase().includes(search.toLowerCase()) ||
        item.userId.cnicNumber.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, tableData])();

  const handleOpenModal = (data: Candidate) => {
    setSelectedCandidate(data);
    openModal();
  };

  const handleOpenRejectModal = (data: Candidate) => {
    setSelectedCandidate(data);
    setRejectionReason('');
    openRejectModal();
  };

  // API functions
  const callingTableAPI = async () => {
    setIsLoading(true);
    const responseData = await getCandidates();
    setTableData(responseData || []);
    setIsLoading(false);
  };

  const handleStatusUpdate = async (
    id: string,
    status: 'approved' | 'rejected',
    reason?: string
  ) => {
    if (status === 'rejected' && !reason) {
      showToast('error', 'Rejection reason is required');
      return;
    }

    setIsRejecting(true);
    const result = await updateCandidateStatus({ status, rejectionReason: reason }, id);
    setIsRejecting(false);

    if (result) {
      if (status === 'rejected') closeRejectModal();
      callingTableAPI();
    }
  };

  // UseEffects
  useEffect(() => {
    callingTableAPI();
  }, []);

  return (
    <>
      <PageMeta title="Candidates" description="Manage Election Candidates" />
      <PageBreadcrumb pageTitle="Candidates" />
      <div className="space-y-6">
        <TableCard
          title="Candidates List"
          desc="View and manage candidates"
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
                      {tableHead.slice(0, user?.userType === 'admin' ? 4 : 5).map((tableHeadRecord: string, index: number) => (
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
                          <TableCell className={TableCellClasses}>
                            <div className="flex flex-col">
                              <span className="font-medium">
                                {record.userId?.firstName} {record.userId?.lastName}
                              </span>
                              <span className="text-xs text-gray-500">{record.userId?.email}</span>
                            </div>
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            <div className="flex items-center gap-2">
                              {record.symbol && (
                                <img
                                  src={record.symbol}
                                  alt="Symbol"
                                  className="w-8 h-8 object-contain rounded-full bg-gray-100"
                                />
                              )}
                              <span>{record.party}</span>
                            </div>
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            {record.userId?.cnicNumber}
                          </TableCell>
                          <TableCell className={TableCellClasses}>
                            <Badge
                              size="sm"
                              color={
                                record.status === 'approved'
                                  ? 'success'
                                  : record.status === 'rejected'
                                    ? 'error'
                                    : 'warning'
                              }
                            >
                              {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-100 text-center flex gap-3 items-center">

                            {user?.userType === 'e-commissioner' && (
                              <>
                                <span title="View Details">
                                  <EyeIcon
                                    className="fill-gray-500 dark:fill-gray-400 size-5 cursor-pointer hover:fill-primary-500"
                                    onClick={() => handleOpenModal(record)}
                                  />
                                </span>
                                {record.status === 'pending' && (
                                  <>
                                    <button
                                      onClick={() => handleStatusUpdate(record._id, 'approved')}
                                      className="text-green-500 hover:text-green-700"
                                      title="Approve"
                                    >
                                      <CheckCircleIcon className="size-5" />
                                    </button>
                                    <button
                                      onClick={() => handleOpenRejectModal(record)}
                                      className="text-red-500 hover:text-red-700"
                                      title="Reject"
                                    >
                                      <CloseIcon className="size-5" />
                                    </button>
                                  </>
                                )}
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
                          No candidates found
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
        <div className="relative w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-gray-900 shadow-xl">
          <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4 z-10">
            <h4 className="text-2xl font-semibold text-gray-800 dark:text-gray-300">
              Candidate Details
            </h4>
          </div>

          <div className="px-6 py-4">
            {selectedCandidate && (
              <div className="space-y-6">
                {/* Personal Info */}
                <div>
                  <h5 className="text-lg font-semibold mb-3 text-gray-700 dark:text-gray-300">
                    Personal Information
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                        Full Name
                      </label>
                      <p className="font-medium text-gray-800 dark:text-gray-200">
                        {selectedCandidate?.userId?.firstName} {selectedCandidate?.userId?.lastName}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                        CNIC
                      </label>
                      <p className="font-medium text-gray-800 dark:text-gray-200">
                        {selectedCandidate?.userId?.cnicNumber}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                        Email
                      </label>
                      <p className="font-medium text-gray-800 dark:text-gray-200">
                        {selectedCandidate?.userId?.email}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                        Contact
                      </label>
                      <p className="font-medium text-gray-800 dark:text-gray-200">
                        {selectedCandidate?.userId?.contactNumbers?.join(', ')}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                        Position
                      </label>
                      <p className="font-medium text-gray-800 dark:text-gray-200">
                        {selectedCandidate.position}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                        Status
                      </label>
                      <div className="mt-1">
                        <Badge
                          size="sm"
                          color={
                            selectedCandidate.status === 'approved'
                              ? 'success'
                              : selectedCandidate.status === 'rejected'
                                ? 'error'
                                : 'warning'
                          }
                        >
                          {selectedCandidate.status.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Party Info */}
                <div>
                  <h5 className="text-lg font-semibold mb-3 text-gray-700 dark:text-gray-300">
                    Party Information
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                        Party Name
                      </label>
                      <p className="font-medium text-gray-800 dark:text-gray-200">
                        {selectedCandidate.party}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 dark:text-gray-400 uppercase block mb-2">
                        Party Symbol
                      </label>
                      {selectedCandidate.symbol ? (
                        <img
                          src={selectedCandidate.symbol}
                          alt="Party Symbol"
                          className="h-20 w-20 object-contain border border-gray-300 dark:border-gray-600 rounded p-2 bg-white dark:bg-gray-700"
                        />
                      ) : (
                        <p className="text-sm text-gray-400">No symbol uploaded</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Documents */}
                <div>
                  <h5 className="text-lg font-semibold mb-3 text-gray-700 dark:text-gray-300">
                    Submitted Documents
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(selectedCandidate.documents).map(([key, url]) => (
                      <div
                        key={key}
                        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800"
                      >
                        <label className="text-xs text-gray-500 dark:text-gray-400 uppercase block mb-3 font-semibold">
                          {key.replace(/_/g, ' ')}
                        </label>
                        {url ? (
                          <div className="flex flex-col gap-3">
                            <div className="aspect-video w-full bg-gray-100 dark:bg-gray-700 rounded overflow-hidden">
                              <img src={url} alt={key} className="w-full h-full object-contain" />
                            </div>
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-500 hover:text-blue-600 dark:text-blue-400 hover:underline text-sm text-center font-medium"
                            >
                              View Full Size →
                            </a>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-400 text-center py-8">Not uploaded</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {selectedCandidate.status === 'rejected' && selectedCandidate.rejectionReason && (
                  <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                    <label className="text-sm text-red-600 dark:text-red-400 font-semibold block mb-2">
                      Rejection Reason
                    </label>
                    <p className="text-red-700 dark:text-red-300">
                      {selectedCandidate.rejectionReason}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal isOpen={isRejectOpen} onClose={closeRejectModal} className="max-w-[500px] m-4">
        <div className="w-full max-w-[500px] rounded-3xl bg-white p-6 dark:bg-gray-900">
          <h4 className="text-xl font-semibold text-gray-800 dark:text-gray-300/90 mb-4">
            Reject Candidate
          </h4>
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-400">
              Are you sure you want to reject{' '}
              <strong>
                {selectedCandidate?.userId?.firstName} {selectedCandidate?.userId?.lastName}
              </strong>
              ?
            </p>
            <div>
              <Label>Reason for Rejection</Label>
              <InputField
                placeholder="Enter reason..."
                value={rejectionReason}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setRejectionReason(e.target.value)
                }
              />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={closeRejectModal}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={() =>
                  selectedCandidate &&
                  handleStatusUpdate(selectedCandidate._id, 'rejected', rejectionReason)
                }
                disabled={isRejecting}
              >
                {isRejecting ? 'Rejecting...' : 'Confirm Rejection'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
