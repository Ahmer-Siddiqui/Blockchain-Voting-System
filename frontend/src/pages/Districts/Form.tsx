import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import ComponentCard from '@comps/common/ComponentCard';
import Label from '@comps/form/Label';
import Input from '@comps/form/input/InputField';
import { useEffect, useRef, useState } from 'react';
import { showToast } from '@utils/toastShow';
import { useNavigate, useSearchParams } from 'react-router';
import { useUser } from '@context/UserContext';
import { createDistrict, getSingleDistrict, updateDistrict } from '@utils/api_handle';
import ButtonLoader from '@comps/ui/button/ButtonLoader';
import { useLocation } from 'react-router';
import Loader from '@comps/Loader';

const tempFields = {
  name: '',
  city: ''
};

export default function DistrictForm() {
  const [formFields, setFormFields] = useState(tempFields);
  const [isBtnLoading, setIsBtnLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const loc = useLocation();
  const [searchParams] = useSearchParams();
  const { user } = useUser();
  const isAPIMounted = useRef(false);

  const id = searchParams.get('id');
  const pathParts = loc.pathname.split('/').filter(Boolean);
  const lastPath = pathParts[pathParts.length - 1];
  const isUpdate = lastPath.includes('update');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormFields({
      ...formFields,
      [name]: value
    });
  };

  const handleSubmit = async () => {
    setIsBtnLoading(true);
    let successMsg;
    if (isUpdate && id) {
      successMsg = await updateDistrict(formFields, id);
    } else {
      successMsg = await createDistrict(formFields);
    }

    if (successMsg) {
      showToast('success', successMsg);
      navigate(`/${user?.userType}/districts`);
    }

    setIsBtnLoading(false);
  };

  const callingSingleFormAPI = async (id: string) => {
    setIsLoading(true);
    const responseData = await getSingleDistrict(id);
    setFormFields(responseData || {});
    isAPIMounted.current = true;
    setIsLoading(false);
  };

  useEffect(() => {
    if (id && isUpdate && !isAPIMounted.current) {
      callingSingleFormAPI(id);
    }

    return () => {
      isAPIMounted.current = false;
    };
  }, [id, isUpdate]);

  return (
    <>
      <PageMeta title={`District - ${isUpdate ? 'Update' : 'Create'}`} description="" />
      <PageBreadcrumb
        pageTitle={`${isUpdate ? 'Update' : 'New'} District`}
        nestedTitles={[
          { path: `/${user?.userType}/districts`, name: 'District' },
          {
            path: '#',
            name: `${isUpdate ? 'Update' : 'Create'} District`
          }
        ]}
      />
      <Loader isLoading={isLoading}>
        <div className="space-y-6">
          <ComponentCard>
            <div className="grid grid-cols-4 gap-x-6 gap-y-5 lg:grid-cols-3">
              <div className="col-span-3 lg:col-span-2">
                <Label>Name</Label>
                <Input type="text" name="name" value={formFields?.name} onChange={handleChange} />
              </div>

              <div className="col-span-3 lg:col-span-1">
                <Label>City</Label>
                <Input type="text" name="city" value={formFields?.city} onChange={handleChange} />
              </div>
            </div>

            <div className="text-end">
              <ButtonLoader
                size="sm"
                className="w-25"
                loading={isBtnLoading}
                loadingTitle={'Submiting...'}
                type="button"
                btnClick={handleSubmit}
              />
            </div>
          </ComponentCard>
        </div>
      </Loader>
    </>
  );
}
