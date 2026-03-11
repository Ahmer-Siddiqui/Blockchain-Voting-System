import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from '../../icons';
import Label from '../form/Label';
import Input from '../form/input/InputField';
import Checkbox from '../form/input/Checkbox';
import ButtonLoader from '../ui/button/ButtonLoader';
import { registerCandidate } from '../../utils/api_handle';

const tempFields = {
  cnic: '',
  email: '',
  password: '',
  contactNumber: ''
};

export default function RegisterCandidateForm() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [formFields, setFormFields] = useState(tempFields);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name == 'contactNumber') {
      const numericValue = value.replace(/[^0-9]/g, '');
      if (numericValue.length > 11) return;
      setFormFields({
        ...formFields,
        [name]: numericValue
      });
      return;
    }
    if (name == 'cnic' && value.length == 16) return;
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
    const payload = { ...formFields, contactNumbers: [formFields.contactNumber] };

    const result = await registerCandidate(payload);
    setIsLoading(false);

    if (result) {
      navigate('/e-candidate/login');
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
              Candidate Registration
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your details to register as a candidate!
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-5">
                {/* CNIC */}
                <div>
                  <Label>
                    CNIC (with dashes)<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    name="cnic"
                    placeholder="1234512345671"
                    value={formFields.cnic}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <Label>
                    Email<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formFields.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Contact Number */}
                <div>
                  <Label>
                    Contact Number (without dashes)<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    name="contactNumber"
                    placeholder="03001234567"
                    value={formFields.contactNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Password */}
                <div>
                  <Label>
                    Password<span className="text-error-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      placeholder="Enter your password"
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formFields.password}
                      onChange={handleChange}
                      required
                    />
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                    >
                      {showPassword ? (
                        <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      ) : (
                        <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      )}
                    </span>
                  </div>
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

            <div className="my-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                Already have an account?{' '}
                <Link
                  to="/e-candidate/login"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
