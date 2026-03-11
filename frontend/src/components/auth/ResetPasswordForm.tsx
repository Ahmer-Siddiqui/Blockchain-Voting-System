import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ChevronLeftIcon } from '../../icons';
import Label from '../form/Label';
import Input from '../form/input/InputField';
import { resetPassword } from '@utils/api_handle';
import ButtonLoader from '@comps/ui/button/ButtonLoader';

const temFormFields = {
  password: ''
};

export default function ResetPasswordForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const id = searchParams.get('id');
  const token = searchParams.get('token');
  const module = searchParams.get('module');

  const [isLoading, setIsLoading] = useState(false);
  const [formFields, setFormFields] = useState(temFormFields);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormFields({
      ...formFields,
      [name]: value
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const response = await resetPassword(formFields, id ?? '', token ?? '', module ?? '');
    if (response?.success) {
      navigate('/login');
    }
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="w-full max-w-md pt-10 mx-auto">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5" />
          Back
        </Link>
      </div>
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Reset Password
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your new password to reset your password!
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <div>
                  <Label>
                    New Password
                  </Label>
                  <Input
                    placeholder="Enter your new password"
                    name="password"
                    value={formFields?.password}
                    onChange={handleChange}
                    required={true}
                  />
                </div>
                <div>
                  <ButtonLoader type="submit" className="w-full" size="sm" loading={isLoading}>
                    Reset Password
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
