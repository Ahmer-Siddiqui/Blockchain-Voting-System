import { useState, useEffect, useRef } from 'react';
import PageMeta from '../../components/common/PageMeta';
import Label from '../../components/form/Label';
import ButtonLoader from '../../components/ui/button/ButtonLoader';
import {
  uploadCandidateFile,
  updateCandidateProfile,
  getDistrictNames,
  getPartyNames
} from '../../utils/api_handle';
import { useUser } from '../../context/UserContext';
import { showToast } from '../../utils/toastShow';
import Select from '@comps/form/Select';

export default function ProfileUpdate() {
  const { user } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    partyId: '',
    districtId: '',
    position: '',
    electionId: ''
  });
  const [documents, setDocuments] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [parties, setParties] = useState<
    { label: string; value: string; position: { label: string; value: string }[] }[]
  >([]);
  const [districts, setDistricts] = useState<{ label: string; value: string }[]>([]);
  const [positions, setPositions] = useState<{ label: string; value: string }[]>([]);

  const isAPIMounted = useRef(false);

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    docType: string,
    dirName: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading((prev) => ({ ...prev, [docType]: true }));
    const result = await uploadCandidateFile(file, dirName);
    console.log(result);
    setUploading((prev) => ({ ...prev, [docType]: false }));

    if (result && result.fileUrl) {
      setDocuments((prev) => ({ ...prev, [docType]: result.fileUrl }));
      showToast('success', `${docType.replace('_', ' ')} uploaded successfully`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const payload = {
      ...formData,
      symbol: documents['symbol'],
      documents
    };

    await updateCandidateProfile(payload);
    setIsLoading(false);
  };

  const callingGetAPIs = async () => {
    const partiesResponse = await getPartyNames();
    if (partiesResponse) {
      setParties(partiesResponse);
    }
    const districtsResponse = await getDistrictNames();
    if (districtsResponse) {
      setDistricts(districtsResponse);
    }
    isAPIMounted.current = true;
  };

  useEffect(() => {
    if (!isAPIMounted.current) {
      callingGetAPIs();
    }

    return () => {
      isAPIMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (parties && parties.length && formData.partyId) {
      setPositions(parties.find((party) => party.value === formData.partyId)?.position || []);
    }
  }, [parties, formData.partyId]);

  useEffect(() => {
    if (user?.electionId) {
      setFormData((prev) => ({ ...prev, electionId: user.electionId || '' }));
    }
  }, [user]);

  return (
    <>
      <PageMeta title="Update Profile" description="Candidate Profile Update" />
      <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
          <h3 className="font-medium text-black dark:text-white">Candidate Profile Information</h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6.5">
            <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">
              <div className="w-full xl:w-1/2">
                <Label>Party</Label>
                <Select
                  options={parties}
                  defaultValue={formData.partyId}
                  onChange={(value: string) => setFormData({ ...formData, partyId: value })}
                />
              </div>

              <div className="w-full xl:w-1/2">
                <Label>Position</Label>
                <Select
                  options={positions}
                  defaultValue={formData.position}
                  onChange={(value: string) => setFormData({ ...formData, position: value })}
                />
              </div>

              <div className="w-full xl:w-1/2">
                <Label>District</Label>
                <Select
                  options={districts}
                  defaultValue={formData.districtId}
                  onChange={(value: string) => setFormData({ ...formData, districtId: value })}
                />
              </div>
            </div>

            <div className="mb-6">
              <h4 className="mb-4 text-title-sm font-semibold text-black dark:text-white">
                Required Documents
              </h4>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Nomination Form */}
                <div>
                  <Label>Nomination Form</Label>
                  {!documents['nomination_form'] ? (
                    <label
                      className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${
                          uploading['nomination_form']
                            ? 'border-primary bg-primary/5 dark:border-primary dark:bg-primary/10'
                            : 'border-stroke bg-gray-50 hover:bg-gray-100 dark:border-strokedark dark:bg-boxdark-2 dark:hover:bg-meta-4'
                        }`}
                    >
                      {uploading['nomination_form'] ? (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-6 h-6 text-primary animate-spin"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          <p className="mt-2 text-xs text-primary">Uploading...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-8 h-8 mb-2 text-bodydark dark:text-bodydark1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <p className="text-xs text-bodydark dark:text-bodydark1">
                            <span className="font-semibold text-primary">Click to upload</span>
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e, 'nomination_form', 'candidate/nomination_forms')
                        }
                        disabled={uploading['nomination_form']}
                      />
                    </label>
                  ) : (
                    <div className="flex items-center gap-3 p-3 border border-stroke rounded-lg bg-gray-50 dark:border-strokedark dark:bg-boxdark-2">
                      <svg
                        className="w-5 h-5 text-success flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span className="text-sm text-success font-medium flex-1 truncate">
                        {documents['nomination_form'].split('/').pop()}
                      </span>
                      <label className="px-2 py-1 text-xs font-medium text-black bg-white border border-stroke rounded cursor-pointer hover:bg-gray-50 dark:text-white dark:bg-boxdark dark:border-strokedark">
                        Change
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, 'nomination_form', 'candidate/nomination_forms')
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setDocuments((prev) => ({ ...prev, nomination_form: '' }))}
                        className="px-2 py-1 text-xs font-medium text-danger bg-danger/10 border border-danger/20 rounded hover:bg-danger/20"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Tax Return */}
                <div>
                  <Label>Tax Return</Label>
                  {!documents['tax_return'] ? (
                    <label
                      className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${
                          uploading['tax_return']
                            ? 'border-primary bg-primary/5 dark:border-primary dark:bg-primary/10'
                            : 'border-stroke bg-gray-50 hover:bg-gray-100 dark:border-strokedark dark:bg-boxdark-2 dark:hover:bg-meta-4'
                        }`}
                    >
                      {uploading['tax_return'] ? (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-6 h-6 text-primary animate-spin"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          <p className="mt-2 text-xs text-primary">Uploading...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-8 h-8 mb-2 text-bodydark dark:text-bodydark1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <p className="text-xs text-bodydark dark:text-bodydark1">
                            <span className="font-semibold text-primary">Click to upload</span>
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, 'tax_return', 'candidate/tax_returns')}
                        disabled={uploading['tax_return']}
                      />
                    </label>
                  ) : (
                    <div className="flex items-center gap-3 p-3 border border-stroke rounded-lg bg-gray-50 dark:border-strokedark dark:bg-boxdark-2">
                      <svg
                        className="w-5 h-5 text-success flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span className="text-sm text-success font-medium flex-1 truncate">
                        {documents['tax_return'].split('/').pop()}
                      </span>
                      <label className="px-2 py-1 text-xs font-medium text-black bg-white border border-stroke rounded cursor-pointer hover:bg-gray-50 dark:text-white dark:bg-boxdark dark:border-strokedark">
                        Change
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, 'tax_return', 'candidate/tax_returns')
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setDocuments((prev) => ({ ...prev, tax_return: '' }))}
                        className="px-2 py-1 text-xs font-medium text-danger bg-danger/10 border border-danger/20 rounded hover:bg-danger/20"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Affidavit */}
                <div>
                  <Label>Affidavit</Label>
                  {!documents['affidavit'] ? (
                    <label
                      className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${
                          uploading['affidavit']
                            ? 'border-primary bg-primary/5 dark:border-primary dark:bg-primary/10'
                            : 'border-stroke bg-gray-50 hover:bg-gray-100 dark:border-strokedark dark:bg-boxdark-2 dark:hover:bg-meta-4'
                        }`}
                    >
                      {uploading['affidavit'] ? (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-6 h-6 text-primary animate-spin"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          <p className="mt-2 text-xs text-primary">Uploading...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-8 h-8 mb-2 text-bodydark dark:text-bodydark1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <p className="text-xs text-bodydark dark:text-bodydark1">
                            <span className="font-semibold text-primary">Click to upload</span>
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, 'affidavit', 'candidate/affidavits')}
                        disabled={uploading['affidavit']}
                      />
                    </label>
                  ) : (
                    <div className="flex items-center gap-3 p-3 border border-stroke rounded-lg bg-gray-50 dark:border-strokedark dark:bg-boxdark-2">
                      <svg
                        className="w-5 h-5 text-success flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span className="text-sm text-success font-medium flex-1 truncate">
                        {documents['affidavit'].split('/').pop()}
                      </span>
                      <label className="px-2 py-1 text-xs font-medium text-black bg-white border border-stroke rounded cursor-pointer hover:bg-gray-50 dark:text-white dark:bg-boxdark dark:border-strokedark">
                        Change
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, 'affidavit', 'candidate/affidavits')}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setDocuments((prev) => ({ ...prev, affidavit: '' }))}
                        className="px-2 py-1 text-xs font-medium text-danger bg-danger/10 border border-danger/20 rounded hover:bg-danger/20"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Criminal Record */}
                <div>
                  <Label>Criminal Record</Label>
                  {!documents['criminal_record'] ? (
                    <label
                      className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${
                          uploading['criminal_record']
                            ? 'border-primary bg-primary/5 dark:border-primary dark:bg-primary/10'
                            : 'border-stroke bg-gray-50 hover:bg-gray-100 dark:border-strokedark dark:bg-boxdark-2 dark:hover:bg-meta-4'
                        }`}
                    >
                      {uploading['criminal_record'] ? (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-6 h-6 text-primary animate-spin"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          <p className="mt-2 text-xs text-primary">Uploading...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-8 h-8 mb-2 text-bodydark dark:text-bodydark1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <p className="text-xs text-bodydark dark:text-bodydark1">
                            <span className="font-semibold text-primary">Click to upload</span>
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e, 'criminal_record', 'candidate/criminal_records')
                        }
                        disabled={uploading['criminal_record']}
                      />
                    </label>
                  ) : (
                    <div className="flex items-center gap-3 p-3 border border-stroke rounded-lg bg-gray-50 dark:border-strokedark dark:bg-boxdark-2">
                      <svg
                        className="w-5 h-5 text-success flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span className="text-sm text-success font-medium flex-1 truncate">
                        {documents['criminal_record'].split('/').pop()}
                      </span>
                      <label className="px-2 py-1 text-xs font-medium text-black bg-white border border-stroke rounded cursor-pointer hover:bg-gray-50 dark:text-white dark:bg-boxdark dark:border-strokedark">
                        Change
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, 'criminal_record', 'candidate/criminal_records')
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setDocuments((prev) => ({ ...prev, criminal_record: '' }))}
                        className="px-2 py-1 text-xs font-medium text-danger bg-danger/10 border border-danger/20 rounded hover:bg-danger/20"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Party Letter */}
                <div>
                  <Label>Party Letter</Label>
                  {!documents['party_letter'] ? (
                    <label
                      className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${
                          uploading['party_letter']
                            ? 'border-primary bg-primary/5 dark:border-primary dark:bg-primary/10'
                            : 'border-stroke bg-gray-50 hover:bg-gray-100 dark:border-strokedark dark:bg-boxdark-2 dark:hover:bg-meta-4'
                        }`}
                    >
                      {uploading['party_letter'] ? (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-6 h-6 text-primary animate-spin"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          <p className="mt-2 text-xs text-primary">Uploading...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-8 h-8 mb-2 text-bodydark dark:text-bodydark1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <p className="text-xs text-bodydark dark:text-bodydark1">
                            <span className="font-semibold text-primary">Click to upload</span>
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e, 'party_letter', 'candidate/party_letters')
                        }
                        disabled={uploading['party_letter']}
                      />
                    </label>
                  ) : (
                    <div className="flex items-center gap-3 p-3 border border-stroke rounded-lg bg-gray-50 dark:border-strokedark dark:bg-boxdark-2">
                      <svg
                        className="w-5 h-5 text-success flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span className="text-sm text-success font-medium flex-1 truncate">
                        {documents['party_letter'].split('/').pop()}
                      </span>
                      <label className="px-2 py-1 text-xs font-medium text-black bg-white border border-stroke rounded cursor-pointer hover:bg-gray-50 dark:text-white dark:bg-boxdark dark:border-strokedark">
                        Change
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, 'party_letter', 'candidate/party_letters')
                          }
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setDocuments((prev) => ({ ...prev, party_letter: '' }))}
                        className="px-2 py-1 text-xs font-medium text-danger bg-danger/10 border border-danger/20 rounded hover:bg-danger/20"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <ButtonLoader type="submit" className="w-full" loading={isLoading}>
              Update Profile
            </ButtonLoader>
          </div>
        </form>
      </div>
    </>
  );
}
