import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import ComponentCard from '@comps/common/ComponentCard';
import Label from '@comps/form/Label';
import Input from '@comps/form/input/InputField';
import { useEffect, useRef, useState } from 'react';
import { showToast } from '@utils/toastShow';
import { useNavigate, useSearchParams } from 'react-router';
import { useUser } from '@context/UserContext';
import {
  createPollingStation,
  getDistrictNames,
  getSinglePollingStations,
  updatePollingStation
} from '@utils/api_handle';
import ButtonLoader from '@comps/ui/button/ButtonLoader';
import { useLocation } from 'react-router';
import Loader from '@comps/Loader';
import Select from '@comps/form/Select';

const tempFields = {
  name: '',
  status: '',
  area: '',
  location: '',
  districtId: ''
};

export default function PollingStationForm() {
  const [formFields, setFormFields] = useState(tempFields);
  const [districtsRecords, setDistrictsRecords] = useState([]);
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
    const updateFields = {
      name: formFields?.name,
      status: formFields?.status,
      electionId: user?.electionId ?? '',
      address: {
        area: formFields?.area,
        location: formFields?.location
      },
      districtId: formFields?.districtId
    };
    if (isUpdate && id) {
      successMsg = await updatePollingStation(updateFields, id);
    } else {
      successMsg = await createPollingStation(updateFields);
    }

    if (successMsg) {
      showToast('success', successMsg);
      navigate(`/${user?.userType}/polling-station`);
    }

    setIsBtnLoading(false);
  };

  const callingSingleFormAPI = async (id: string) => {
    setIsLoading(true);
    const responseData = await getSinglePollingStations(id);
    const reUpdateForm = {
      name: responseData?.name,
      status: responseData?.status,
      area: responseData?.address?.area,
      location: responseData?.address?.location,
      districtId: responseData?.districtId
    };
    setFormFields(reUpdateForm || {});
    isAPIMounted.current = true;
    setIsLoading(false);
  };

  const callingGetAPIs = async () => {
    const districtsResponse = await getDistrictNames();
    if (districtsResponse) {
      setDistrictsRecords(districtsResponse);
    }
  };

  useEffect(() => {
    if (!isAPIMounted.current) {
      callingGetAPIs();
    }

    if (id && isUpdate && !isAPIMounted.current) {
      callingSingleFormAPI(id);
    }

    return () => {
      isAPIMounted.current = false;
    };
  }, [id, isUpdate]);

  return (
    <>
      <PageMeta title={`Polling Station - ${isUpdate ? 'Update' : 'Create'}`} description="" />
      <PageBreadcrumb
        pageTitle={`${isUpdate ? 'Update' : 'New'} Polling Station`}
        nestedTitles={[
          { path: `/${user?.userType}/polling-station`, name: 'Polling Station' },
          {
            path: '#',
            name: `${isUpdate ? 'Update' : 'Create'} Polling Station`
          }
        ]}
      />
      <Loader isLoading={isLoading}>
        <div className="space-y-6">
          <ComponentCard>
            <div className="grid grid-cols-4 gap-x-6 gap-y-5 lg:grid-cols-3">
              <div className="col-span-2 lg:col-span-1">
                <Label>Name</Label>
                <Input type="text" name="name" value={formFields?.name} onChange={handleChange} />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Status</Label>
                <Select
                  options={[
                    { label: 'Active', value: 'active' },
                    { label: 'In-Active', value: 'inactive' }
                  ]}
                  loading={isLoading}
                  defaultValue={formFields?.status}
                  onChange={(e) => setFormFields({ ...formFields, status: e })}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>District</Label>
                <Select
                  options={districtsRecords}
                  loading={isLoading}
                  defaultValue={formFields?.districtId}
                  onChange={(e) => setFormFields({ ...formFields, districtId: e })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div className="col-span-2 lg:col-span-1">
                <Label>Area</Label>
                <Input type="text" name="area" value={formFields?.area} onChange={handleChange} />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Location</Label>
                <Input
                  type="text"
                  name="location"
                  value={formFields?.location}
                  onChange={handleChange}
                />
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
