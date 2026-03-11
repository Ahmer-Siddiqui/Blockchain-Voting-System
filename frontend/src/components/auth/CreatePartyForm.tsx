import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeftIcon } from '../../icons';
import Label from '../form/Label';
import Input from '../form/input/InputField';
import Checkbox from '../form/input/Checkbox';
import ButtonLoader from '../ui/button/ButtonLoader';
import { registerParty, uploadCandidateFile } from '../../utils/api_handle';
import MultiSelect from '@comps/form/MultiSelect';
import { showToast } from '@utils/toastShow';

const tempFields = {
  cnicNumber: '',
  name: '',
  position: [] as string[],
  symbol: ''
};

const positions: { label: string; value: string; selected: boolean }[] = [
  { label: 'National Assembly', value: 'NA', selected: false },
  { label: 'Provincial Punjab', value: 'PP', selected: false },
  { label: 'Provincial Sindh', value: 'PS', selected: false },
  { label: 'Provincial Balochistan', value: 'PB', selected: false },
  { label: 'Provincial Khyber Pakhtunkhwa', value: 'PK', selected: false }
];

export default function CreatePartyForm() {
  const navigate = useNavigate();
  const [isChecked, setIsChecked] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [formFields, setFormFields] = useState(tempFields);
  const [uploading, setUploading] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name == 'cnicNumber' && value.length == 16) return;
    setFormFields({
      ...formFields,
      [name]: value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isChecked) {
      // You might want to show an error toast here
      return;
    }
    setIsLoading(true);

    const result = await registerParty(formFields);
    setIsLoading(false);

    if (result) {
      navigate('/login');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, dirName: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const result = await uploadCandidateFile(file, dirName);
    console.log(result);
    setUploading(false);

    if (result && result.fileUrl) {
      setFormFields({ ...formFields, symbol: result.fileUrl });
      showToast('success', `Symbol uploaded successfully`);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-screen">
      <div className="w-full max-w-md mx-auto mb-5 pt-10 px-4">
        <Link
          to="/login"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5" />
          Back to Login
        </Link>
      </div>
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto px-4 pb-10">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Party Registration
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your details to register a party!
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-5">
                {/* cnicNumber */}
                <div>
                  <Label>
                    cnicNumber (with dashes)<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    name="cnicNumber"
                    placeholder="1234512345671"
                    value={formFields.cnicNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Name */}
                <div>
                  <Label>
                    Party Name<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    name="name"
                    placeholder="Enter your Party Name"
                    value={formFields.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Position */}
                <div>
                  <Label>
                    Position (e.g. PP, PS, PB, PK)<span className="text-error-500">*</span>
                  </Label>

                  <MultiSelect
                    options={positions}
                    onChange={(values) => setFormFields({ ...formFields, position: values })}
                    placeholder="Select positions"
                    defaultValue={formFields.position}
                    isSearchInput={false}
                  />
                </div>

                {/* Symbol */}
                <div>
                  <Label>
                    Symbol<span className="text-error-500">*</span>
                  </Label>

                  {!formFields.symbol ? (
                    <label
                      className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${
                          uploading
                            ? 'border-brand-300 bg-brand-50 dark:border-brand-700 dark:bg-brand-900/20'
                            : 'border-gray-300 bg-gray-50 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700'
                        }`}
                    >
                      {uploading ? (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-8 h-8 text-brand-500 animate-spin"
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
                          <p className="mt-2 text-sm text-brand-600 dark:text-brand-400">
                            Uploading...
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-4">
                          <svg
                            className="w-10 h-10 mb-3 text-gray-400 dark:text-gray-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          <p className="mb-1 text-sm text-gray-600 dark:text-gray-400">
                            <span className="font-semibold text-brand-600 dark:text-brand-400">
                              Click to upload
                            </span>{' '}
                            party symbol
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            PNG, JPG or SVG (max 2MB)
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, 'party/symbols')}
                        disabled={uploading}
                      />
                    </label>
                  ) : (
                    <div className="relative w-full p-4 border border-gray-200 rounded-lg bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
                      <div className="flex items-center gap-4">
                        {/* Image Preview */}
                        <div className="relative flex-shrink-0 w-24 h-24 overflow-hidden bg-white border border-gray-200 rounded-lg dark:border-gray-600 dark:bg-gray-900">
                          <img
                            src={formFields.symbol}
                            alt="Party Symbol"
                            className="object-contain w-full h-full p-2"
                          />
                        </div>

                        {/* Info & Actions */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <svg
                              className="w-5 h-5 text-success-500"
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
                            <span className="text-sm font-medium text-success-600 dark:text-success-400">
                              Symbol uploaded
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 truncate dark:text-gray-400">
                            {formFields.symbol.split('/').pop()}
                          </p>

                          {/* Change Button */}
                          <label className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50 dark:text-gray-300 dark:bg-gray-700 dark:border-gray-600 dark:hover:bg-gray-600 transition-colors">
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                              />
                            </svg>
                            Change
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              onChange={(e) => handleFileUpload(e, 'party/symbols')}
                            />
                          </label>

                          {/* Remove Button */}
                          <button
                            type="button"
                            onClick={() => setFormFields({ ...formFields, symbol: '' })}
                            className="inline-flex items-center gap-1.5 ml-2 px-3 py-1.5 text-xs font-medium text-error-600 bg-error-50 border border-error-200 rounded-md hover:bg-error-100 dark:text-error-400 dark:bg-error-900/20 dark:border-error-800 dark:hover:bg-error-900/40 transition-colors"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Checkbox */}
                <div className="hidden items-center gap-3">
                  <Checkbox className="w-5 h-5" checked={isChecked} onChange={setIsChecked} />
                  <p className="inline-block font-normal text-gray-500 dark:text-gray-400">
                    By creating an account means you agree to the{' '}
                    <span className="text-gray-800 dark:text-white/90">Terms and Conditions,</span>{' '}
                    and our <span className="text-gray-800 dark:text-white">Privacy Policy</span>
                  </p>
                </div>

                {/* Button */}
                <div>
                  <ButtonLoader
                    type="submit"
                    className="w-full"
                    loading={isLoading}
                    disabled={!isChecked}
                  >
                    Sign Up
                  </ButtonLoader>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
