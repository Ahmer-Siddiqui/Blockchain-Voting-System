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
  getSingleVoter,
  getUsersRoleWiseOnly,
  updateVoter
} from '@utils/api_handle';
import ButtonLoader from '@comps/ui/button/ButtonLoader';
import { useLocation } from 'react-router';
import Loader from '@comps/Loader';
import Select from '@comps/form/Select';
import Switch from '@comps/form/switch/Switch';
import { User } from '@utils/interfaces';

const tempFields = {
  _id: '',
  voterStationId: '',
  electionId: '',
  canVote: false
};

export default function VotersForm() {
  const [formFields, setFormFields] = useState(tempFields);
  const [isBtnLoading, setIsBtnLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [url, setUrl] = useState('');
  const [votersRecords, setVotersRecords] = useState<any[]>([]);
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
      _id: formFields?._id,
      voterStationId: formFields?.voterStationId,
      electionId: user?.electionId || '',
      canVote: formFields?.canVote
    };
    if (isUpdate && id) {
      successMsg = await updateVoter(updateFields, id);
    }

    if (successMsg) {
      showToast('success', successMsg);
      navigate(`/${user?.userType}/voters`);
    }

    setIsBtnLoading(false);
  };

  const callingSingleFormAPI = async (id: string) => {
    setIsLoading(true);
    const responseData = await getSingleVoter(id);
    setFormFields(responseData || {});
    setUrl(responseData?.voterVerification?.cnicPicture);
    isAPIMounted.current = true;
    setIsLoading(false);
  };

  const callingGetAPIs = async () => {
    const votersResponse = await getUsersRoleWiseOnly('Voter');
    if (votersResponse) {
      setVotersRecords(votersResponse);
    }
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
      <PageMeta title={`Voter - ${isUpdate ? 'Update' : 'Create'}`} description="" />
      <PageBreadcrumb
        pageTitle={`${isUpdate ? 'Update' : 'New'} Voter`}
        nestedTitles={[
          { path: `/${user?.userType}/voters`, name: 'Voters' },
          {
            path: '#',
            name: `${isUpdate ? 'Update' : 'New'} Voter`
          }
        ]}
      />
      <Loader isLoading={isLoading}>
        <div className="space-y-6">
          <ComponentCard>
            <div className="grid grid-cols-4 gap-x-6 gap-y-5 lg:grid-cols-3">
              <div className="col-span-1 lg:col-span-3">
                <Label>Voter</Label>
                <Select
                  options={votersRecords}
                  loading={isLoading}
                  defaultValue={formFields?._id}
                  disabled={isUpdate}
                  onChange={(e) => setFormFields({ ...formFields, _id: e })}
                />
              </div>
              <div className="col-span-1 lg:col-span-3">
                <Label>Station</Label>
                <Select
                  options={stationsRecords}
                  loading={isLoading}
                  defaultValue={formFields?.voterStationId}
                  onChange={(e) => setFormFields({ ...formFields, voterStationId: e })}
                />
              </div>

              <div className="col-span-1 lg:col-span-3">
                <Switch
                  label="Can Vote"
                  loading={isLoading}
                  defaultChecked={formFields?.canVote}
                  onChange={(e) => setFormFields({ ...formFields, canVote: e })}
                />
              </div>

              <div className="col-span-1 lg:col-span-3">
                <span className="text-gray-800 dark:text-gray-400">CNIC Number: {votersRecords.find((voter: User) => voter._id === formFields?._id)?.cnicNumber || "-" }</span>
              </div>
            </div>
            {url && (
              <div className="aspect-video w-2/5 bg-gray-100 dark:bg-gray-700 rounded overflow-hidden">
                <img src={url} alt={''} className="w-full h-full object-contain" />
              </div>
            )}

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
