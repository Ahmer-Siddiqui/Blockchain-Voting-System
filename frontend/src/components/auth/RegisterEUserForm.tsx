import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { EyeCloseIcon, EyeIcon } from '../../icons';
import Label from '../form/Label';
import Input from '../form/input/InputField';
import Form from '@comps/form/Form';
import ButtonLoader from '@comps/ui/button/ButtonLoader';
import { showToast } from '@utils/toastShow';
import { createNewRoleUser } from '@utils/api_handle';

const tempFields = {
  contactNumbers: '',
  email: '',
  password: ''
};

export default function RegisterEUserForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [formFields, setFormFields] = useState(tempFields);

  const id = searchParams.get('userId');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name == 'contactNumbers') {
      const numericValue = value.replace(/[^0-9]/g, '');
      if (numericValue.length > 11) return;
      setFormFields({
        ...formFields,
        [name]: numericValue
      });
      return;
    }
    setFormFields({
      ...formFields,
      [name]: value
    });
  };

  const handleSubmit = async () => {
    setLoading(true);

    const successMsg = await createNewRoleUser({ ...formFields, userId: id ?? '' });
    if (successMsg) {
      showToast('success', successMsg);
      navigate('/login');
    }

    setLoading(false);
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto mt-10">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Register Yourself
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your details to register!
            </p>
          </div>
          <div>
            <Form onSubmit={handleSubmit}>
              <div className="space-y-5">
                <div>
                  <Label>
                    Email<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formFields?.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <Label>
                    Contact Number (without dashes)<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    id="contactNumbers"
                    name="contactNumbers"
                    placeholder="Enter your contact Number"
                    value={formFields?.contactNumbers}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <Label>
                    Password<span className="text-error-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      placeholder="Enter your password"
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formFields?.password}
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
                <ButtonLoader type="submit" className="w-full" size="sm" loading={isLoading}>
                  Register
                </ButtonLoader>
              </div>
            </Form>

            <div className="my-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                Already have an account?
                <Link
                  to="/login"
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
