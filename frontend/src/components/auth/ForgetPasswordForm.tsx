import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChevronLeftIcon } from '../../icons';
import Label from '../form/Label';
import Input from '../form/input/InputField';
import { getNameByType, getWebModuleRoute } from '@utils/helper_fun';
import { forgetPassword } from '@utils/api_handle';
import ButtonLoader from '@comps/ui/button/ButtonLoader';

const temFormFields = {
  email: ''
};

export default function ForgetPasswordForm() {
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [formFields, setFormFields] = useState(temFormFields);

  const type = getWebModuleRoute(window.location.pathname);
  const role = getNameByType(type);
  const userRole = role;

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

    const response = await forgetPassword(formFields);
    if (response?.success) {
      navigate(`/${type}/login`);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="w-full max-w-md pt-10 mx-auto">
        <Link
          to={`/${type}/login`}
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
              Forget As <span className="text-sm text-brand-500">{userRole}</span>
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your email to reset your password!
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <div>
                  <Label>
                    Email
                  </Label>
                  <Input
                    placeholder="info@gmail.com"
                    name="email"
                    value={formFields?.email}
                    onChange={handleChange}
                    required={true}
                  />
                </div>
                <div>
                  <ButtonLoader type="submit" className="w-full" size="sm" loading={isLoading}>
                    Forget Password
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
