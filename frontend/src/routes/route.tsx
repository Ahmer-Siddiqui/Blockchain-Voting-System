import React, { useEffect, useState, ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getWebModuleRoute } from '@utils/helper_fun';
import FullPageLoader from '@comps/FullPageLoader';
import { handleApiErrorMsg } from '@utils/axios';
import { useUser } from '@context/UserContext';
import { getUserCredentials } from '@utils/api_handle';

interface AuthProps {
  children: ReactNode;
}

export const Auth: React.FC<AuthProps> = ({ children }) => {
  // default hooks
  const location = useLocation();
  const navigate = useNavigate();
  const { user, setUser } = useUser();

  // variables
  const module = getWebModuleRoute(location?.pathname);
  const token = localStorage.getItem(`${module}_token`);

  // states
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const interval = setTimeout(() => {
      if (user) {
        setIsLoading(false);
      } else if (token) {
        getUserDetail(module);
      } else {
        navigate('/login');
      }
    }, 1000);

    return () => clearTimeout(interval);
  }, [user, token, navigate]);

  const getUserDetail = async (module: string) => {
    try {
      const profileResponse = await getUserCredentials(module);
      setUser({ ...profileResponse, userType: module });
    } catch (error) {
      const err: { status: number; message: string } = handleApiErrorMsg(error);
      console.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <FullPageLoader isLoading={isLoading} />;
  }

  return <>{children}</>;
};
