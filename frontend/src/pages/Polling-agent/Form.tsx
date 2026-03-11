import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import ComponentCard from '@comps/common/ComponentCard';
import Label from '@comps/form/Label';
import { useEffect, useRef, useState } from 'react';
import { showToast } from '@utils/toastShow';
import { useNavigate, useSearchParams } from 'react-router';
import { useUser } from '@context/UserContext';
import {
  getPollingStationNames,
  getSinglePollingAgent,
  updatePollingAgent
} from '@utils/api_handle';
import ButtonLoader from '@comps/ui/button/ButtonLoader';
import { useLocation } from 'react-router';
import Loader from '@comps/Loader';
import Select from '@comps/form/Select';

const tempFields = {
  userId: '',
  stationId: '',
  electionId: '',
  status: ''
};

export default function PollingAgentForm() {
  const [formFields, setFormFields] = useState(tempFields);
  const [isBtnLoading, setIsBtnLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pollingOfficerRecords, setPollingOffierRecords] = useState<
    { label: string; value: string }[]
  >([]);
  const [stationsRecords, setStationsRecords] = useState([]);

  const navigate = useNavigate();
  const loc = useLocation();
  const [searchParams] = useSearchParams();
  const { user } = useUser();
  const isAPIMounted = useRef(false);

  const id = searchParams.get('id');
  const pathParts = loc.pathname.split('/').filter(Boolean);
  const lastPath = pathParts[pathParts.length - 1];
  const isUpdate = lastPath.includes('update');

  const handleSubmit = async () => {
    setIsBtnLoading(true);
    let successMsg;
    const updateFields = {
      userId: formFields?.userId,
      stationId: formFields?.stationId,
      electionId: formFields?.electionId,
      status: formFields?.status
    };
    if (isUpdate && id) {
      successMsg = await updatePollingAgent(updateFields, id);
    }

    if (successMsg) {
      showToast('success', successMsg);
      navigate(`/${user?.userType}/polling-agent`);
    }

    setIsBtnLoading(false);
  };

  const callingSingleFormAPI = async (id: string) => {
    setIsLoading(true);
    const responseData = await getSinglePollingAgent(id);
    setFormFields(responseData || {});
    setPollingOffierRecords([
      {
        label: `${responseData?.userId?.firstName} ${responseData?.userId?.lastName}`,
        value: responseData?.userId?._id
      }
    ]);
    isAPIMounted.current = true;
    setIsLoading(false);
  };

  const callingGetAPIs = async () => {
    const stationsResponse = await getPollingStationNames();
    if (stationsResponse) {
      setStationsRecords(stationsResponse);
    }
  };

  useEffect(() => {
    if (!isAPIMounted.current) {
      callingGetAPIs();
    }

    if (id && !isAPIMounted.current) {
      callingSingleFormAPI(id);
    }

    return () => {
      isAPIMounted.current = false;
    };
  }, [id, isUpdate]);

  return (
    <>
      <PageMeta title={`Polling Agent - ${isUpdate ? 'Update' : 'Create'}`} description="" />
      <PageBreadcrumb
        pageTitle={`${isUpdate ? 'Update' : 'New'} Polling Agent`}
        nestedTitles={[
          { path: `/${user?.userType}/polling-agent`, name: 'Polling Agent' },
          {
            path: '#',
            name: `${isUpdate ? 'Update' : 'New'} Polling Agent`
          }
        ]}
      />
      <Loader isLoading={isLoading}>
        <div className="space-y-6">
          <ComponentCard>
            <div className="grid grid-cols-4 gap-x-6 gap-y-5 lg:grid-cols-3">
              <div className="col-span-1 lg:col-span-3">
                <Label>Polling Agent</Label>
                <Select
                  options={pollingOfficerRecords}
                  loading={isLoading}
                  defaultValue={formFields?.userId}
                  disabled={isUpdate}
                  onChange={(e) => setFormFields({ ...formFields, userId: e })}
                />
              </div>
              <div className="col-span-1 lg:col-span-3">
                <Label>Station</Label>
                <Select
                  options={stationsRecords}
                  loading={isLoading}
                  defaultValue={formFields?.stationId}
                  onChange={(e) => setFormFields({ ...formFields, stationId: e })}
                />
              </div>

              <div className="col-span-1 lg:col-span-3">
                <Label>Status</Label>
                <Select
                  options={[
                    { label: 'Active', value: 'active' },
                    { label: 'In-Active', value: 'inactive' },
                    { label: 'Suspended', value: 'suspended' }
                  ]}
                  loading={isLoading}
                  defaultValue={formFields?.status}
                  onChange={(e) => setFormFields({ ...formFields, status: e })}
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
