import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import ComponentCard from '@comps/common/ComponentCard';
import Label from '@comps/form/Label';
import Input from '@comps/form/input/InputField';
import { EyeCloseIcon, EyeIcon } from '@icons/index';
import ButtonLoader from '@comps/ui/button/ButtonLoader';
import { createNewAdmin } from '@utils/api_handle';
import { showToast } from '@utils/toastShow';

const tempFields = {
  name: '',
  email: '',
  password: ''
};

export default function AdminForm() {
  const navigate = useNavigate();

  const [formFields, setFormFields] = useState(tempFields);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormFields({
      ...formFields,
      [name]: value
    });
  };

  const handleSubmit = async () => {
    setIsLoading(true);

    const successMsg = await createNewAdmin(formFields);
    if (successMsg) {
      showToast('success', successMsg);
      navigate(`/admin/admins`);
    }

    setIsLoading(false);
  };

  return (
    <>
      <PageMeta title="Admin - Create" description="" />
      <PageBreadcrumb
        pageTitle="New Admin"
        nestedTitles={[
          { path: '/admin/admins', name: 'Admins' },
          { path: '#', name: 'Create New Admin' }
        ]}
      />

      <div className="space-y-6">
        <ComponentCard>
          <div className="space-y-6">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                type="text"
                id="name"
                name="name"
                value={formFields?.name}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                type="email"
                id="email"
                name="email"
                value={formFields?.email}
                onChange={handleChange}
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  id="password"
                  name="password"
                  value={formFields?.password}
                  onChange={handleChange}
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                >
                  {showPassword ? (
                    <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                  ) : (
                    <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                  )}
                </button>
              </div>
            </div>
            <div className="text-end">
              <ButtonLoader
                size="sm"
                loading={isLoading}
                loadingTitle={'Submiting...'}
                type="button"
                btnClick={handleSubmit}
              />
            </div>
          </div>
        </ComponentCard>
      </div>
    </>
  );
}
