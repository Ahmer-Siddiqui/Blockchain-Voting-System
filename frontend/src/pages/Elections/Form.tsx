import { CalenderIcon } from '@icons/index';
import PageBreadcrumb from '@comps/common/PageBreadCrumb';
import PageMeta from '@comps/common/PageMeta';
import ComponentCard from '@comps/common/ComponentCard';
import Label from '@comps/form/Label';
import Input from '@comps/form/input/InputField';
import Flatpickr from 'react-flatpickr';
import { useEffect, useRef, useState } from 'react';
import { showToast } from '@utils/toastShow';
import { useNavigate, useSearchParams } from 'react-router';
import { useUser } from '@context/UserContext';
import { createElection, getSingleElection, updateElection } from '@utils/api_handle';
import ButtonLoader from '@comps/ui/button/ButtonLoader';
import { useLocation } from 'react-router';
import Loader from '@comps/Loader';

const tempFields = {
  title: '',
  description: '',
  startDate: '',
  startTime: '',
  endTime: '',
};

export default function ElectionForm() {
  const [formFields, setFormFields] = useState(tempFields);
  const [isBtnLoading, setIsBtnLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user } = useUser();
  const isAPIMounted = useRef(false);

  const id = searchParams.get('id');
  const pathParts = location.pathname.split('/').filter(Boolean);
  const lastPath = pathParts[pathParts.length - 1];
  const isUpdate = lastPath.includes('update');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormFields({
      ...formFields,
      [name]: value
    });
  };

  const handleDateChange = (selectedDates: Date[], name: string) => {
    const newDate = selectedDates[0];
    if (!newDate) return;

    setFormFields({
      ...formFields,
      [name]: newDate
    });
  };

  const handleSubmit = async () => {
    setIsBtnLoading(true);
    let successMsg;

    // Combine startDate with startTime and endTime to create full Date objects
    const baseDate = formFields?.startDate ? new Date(formFields.startDate) : new Date();
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth();
    const day = baseDate.getDate();
    
    let startDateTime: Date;
    let endDateTime: Date;

    if (formFields?.startTime) {
      const [startHours, startMinutes] = formFields.startTime.split(':').map(Number);
      // Use Date.UTC to create a UTC date directly (no timezone offset applied)
      startDateTime = new Date(Date.UTC(year, month, day, startHours, startMinutes, 0, 0));
    } else {
      startDateTime = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    }

    if (formFields?.endTime) {
      const [endHours, endMinutes] = formFields.endTime.split(':').map(Number);
      // Use Date.UTC to create a UTC date directly (no timezone offset applied)
      endDateTime = new Date(Date.UTC(year, month, day, endHours, endMinutes, 0, 0));
    } else {
      endDateTime = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    }

    // Build payload with startDate containing start datetime and endDate containing end datetime
    const { startTime, endTime, ...restFields } = formFields;
    const updateFields = {
      ...restFields,
      startDate: startDateTime.toISOString(),
      endDate: endDateTime.toISOString()
    };

    if (isUpdate && id) {
      successMsg = await updateElection(updateFields, id);
    } else {
      successMsg = await createElection(updateFields);
    }

    if (successMsg) {
      showToast('success', successMsg);
      navigate(`/${user?.userType}/elections`);
    }

    setIsBtnLoading(false);
  };

  const callingSingleFormAPI = async (id: string) => {
    setIsLoading(true);
    const responseData = await getSingleElection(id);
    
    if (responseData) {
      // Convert Date strings to "HH:mm" format for time inputs (using UTC to match how we store)
      const formatTime = (dateStr: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const hours = date.getUTCHours().toString().padStart(2, '0');
        const minutes = date.getUTCMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
      };

      setFormFields({
        ...responseData,
        startTime: formatTime(responseData.startDate),
        endTime: formatTime(responseData.endDate)
      });
    } else {
      setFormFields(tempFields);
    }
    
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
      <PageMeta title={`Elections - ${isUpdate ? 'Update' : 'Create'}`} description="" />
      <PageBreadcrumb
        pageTitle={`${isUpdate ? 'Update' : 'New'} Election`}
        nestedTitles={[
          { path: `/${user?.userType}/elections`, name: 'Elections' },
          {
            path: '#',
            name: `${isUpdate ? 'Update' : 'Create New'} Election`
          }
        ]}
      />
      <Loader isLoading={isLoading}>
        <div className="space-y-6">
          <ComponentCard>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div className="col-span-2 lg:col-span-1">
                <Label>Title</Label>
                <Input type="text" name="title" value={formFields?.title} onChange={handleChange} />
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

              <div className="col-span-1 lg:col-span-2">
                <div className="relative w-full">
                  <Flatpickr
                    name="startDate"
                    value={formFields?.startDate}
                    onChange={(e) => handleDateChange(e, 'startDate')}
                    options={{
                      dateFormat: 'Y-m-d'
                      // maxDate: "today",
                    }}
                    placeholder="Select Your Date"
                    className="peer h-13 w-full rounded-md border border-gray-300 bg-white px-3 pt-5 pb-2 text-sm placeholder-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700"
                  />
                  <label
                    htmlFor="date"
                    className="absolute left-3 top-1.5 text-xs text-gray-500 peer-focus:text-blue-500 transition-all"
                  >
                    Start Date
                  </label>
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                    <CalenderIcon className="w-5 h-5" />
                  </span>
                </div>
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>Start Time</Label>
                <Input
                  type="time"
                  name="startTime"
                  value={formFields?.startTime}
                  onChange={handleChange}
                />
              </div>

              <div className="col-span-2 lg:col-span-1">
                <Label>End Time</Label>
                <Input
                  type="time"
                  name="endTime"
                  value={formFields?.endTime}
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
