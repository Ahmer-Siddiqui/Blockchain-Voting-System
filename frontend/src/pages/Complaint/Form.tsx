import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import ComponentCard from '@comps/common/ComponentCard';
import Label from '@comps/form/Label';
import Input from '@comps/form/input/InputField';
import { useEffect, useRef, useState } from 'react';
import { showToast } from '@utils/toastShow';
import { useNavigate, useSearchParams } from 'react-router';
import { useUser } from '@context/UserContext';
import { createComplaint, getSingleComplaint, updateComplaint } from '@utils/api_handle';
import ButtonLoader from '@comps/ui/button/ButtonLoader';
import { useLocation } from 'react-router';
import Loader from '@comps/Loader';
import Select from '@comps/form/Select';

const tempFields = {
  complaintTitle: '',
  description: '',
  category: '',
  againstType: '',
  againstName: '',
  status: '',
  electionId: '',
  resolutionDetails: ''
};

const category = [
  {
    label: 'Tampering',
    value: 'tampering'
  },
  {
    label: 'Corruption',
    value: 'corruption'
  },
  {
    label: 'Misconduct',
    value: 'misconduct'
  },
  {
    label: 'Other',
    value: 'other'
  }
];

const againstType = [
  {
    label: 'Polling Officer',
    value: 'polling-officer'
  },
  {
    label: 'Candidate',
    value: 'candidate'
  },
  {
    label: 'Election Commissioner',
    value: 'election-commission'
  },
  {
    label: 'Election Agent',
    value: 'election-agent'
  },
  {
    label: 'System',
    value: 'system'
  },
  {
    label: 'Other',
    value: 'other'
  }
];

export default function ComplaintForm() {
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
      successMsg = await updateComplaint(formFields, id);
    } else {
      successMsg = await createComplaint({ ...formFields, electionId: user?.electionId ?? '' });
    }

    if (successMsg) {
      showToast('success', successMsg);
      navigate(`/${user?.userType}/complaint-box`);
    }

    setIsBtnLoading(false);
  };

  const callingSingleFormAPI = async (id: string) => {
    setIsLoading(true);
    const responseData = await getSingleComplaint(id);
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
      <PageMeta title={`Complaint Box - ${isUpdate ? 'Update' : 'Create'}`} description="" />
      <PageBreadcrumb
        pageTitle={`${isUpdate ? 'Update' : 'New'} Complaint Box`}
        nestedTitles={[
          { path: `/${user?.userType}/complaint-box`, name: 'Complaint Box' },
          {
            path: '#',
            name: `${isUpdate ? 'Update' : 'Create'} Complaint Box`
          }
        ]}
      />
      <Loader isLoading={isLoading}>
        <div className="space-y-6">
          <ComponentCard>
            <div className="grid grid-cols-4 gap-x-6 gap-y-5 lg:grid-cols-3">
              <div className="col-span-2 lg:col-span-1">
                <Label>Complaint Title</Label>
                <Input
                  type="text"
                  name="complaintTitle"
                  value={formFields?.complaintTitle}
                  onChange={handleChange}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Description</Label>
                <Input
                  type="text"
                  name="description"
                  value={formFields?.description}
                  onChange={handleChange}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Category</Label>
                <Select
                  options={category}
                  loading={isLoading}
                  defaultValue={formFields?.category}
                  onChange={(e) => setFormFields({ ...formFields, category: e })}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Against Type</Label>
                <Select
                  options={againstType}
                  loading={isLoading}
                  defaultValue={formFields?.againstType}
                  onChange={(e) => setFormFields({ ...formFields, againstType: e })}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Against Name</Label>
                <Input
                  type="text"
                  name="againstName"
                  value={formFields?.againstName}
                  onChange={handleChange}
                />
              </div>

              {isUpdate && user?.userType == 'e-commissioner' ? (
                <div className="col-span-2 lg:col-span-1">
                  <Label>Status</Label>
                  <Select
                    options={[
                      { label: 'Pending', value: 'pending' },
                      { label: 'Under Investigation', value: 'under-investigation' },
                      { label: 'Resolved', value: 'resolved' },
                      { label: 'Rejected', value: 'rejected' }
                    ]}
                    loading={isLoading}
                    defaultValue={formFields?.status}
                    onChange={(e) => setFormFields({ ...formFields, status: e })}
                  />
                </div>
              ) : null}

              {isUpdate && formFields?.status == 'resolved' ? (
                <div className="col-span-3">
                  <Label>Resolution Details</Label>
                  <Input
                    type="textarea"
                    name="resolutionDetails"
                    value={formFields?.resolutionDetails || ''}
                    onChange={handleChange}
                  />
                </div>
              ) : null}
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
