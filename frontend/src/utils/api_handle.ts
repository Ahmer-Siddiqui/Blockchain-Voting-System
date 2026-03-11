import { api, handleApiErrorMsg } from './axios';
import { cleanStorage, getWebModuleRoute } from './helper_fun';
import { showToast } from './toastShow';
import { apiRoutes } from './url_helper';

export const getElectionResult = async () => {
  try {
    const response = await api.get('/election-result');

    console.log(response, 'API---Response---> getElectionResult');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> getElectionResult', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};
export const getDistrictTotalVoters = async () => {
  try {
    const response = await api.get('/district-voters');

    console.log(response, 'API---Response---> getDistrictTotalVoters');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> getDistrictTotalVoters', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};
export const getCurrentElection = async () => {
  try {
    const response = await api.get('/current-election');

    console.log(response, 'API---Response---> getCurrentElection');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> getCurrentElection', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

const userUnAuth = (msg?: string) => {
  if (msg) {
    showToast('error', msg);
    setTimeout(() => {
      cleanStorage();
      window.location.href = '/';
    }, 1000);
  } else {
    cleanStorage();
    window.location.href = '/';
  }
};

export const userLogin = async (data: { email: string; password: string }) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.LOGIN;
    const response = await api.post(endpoint, data);

    console.log(response, 'API---Response---> Login');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      showToast('success', 'Welcome back!');
      localStorage.setItem(`${module}_token`, responseData);
      const profileResponse = await getUserCredentials(module);
      const user = {
        ...profileResponse,
        userType: module
      };

      return user;
    } else {
      showToast('error', 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> Login', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

export const changePassword = async (data: { currentPassword: string; newPassword: string }) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.CHANGE_PASSWORD;
    const response = await api.put(endpoint, data);

    console.log(response, 'API---Response---> changePassword');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data;
      showToast('success', 'Password changed successfully!');
      return responseData;
    } else {
      showToast('error', response?.data?.message || 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> changePassword', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

export const forgetPassword = async (data: { email: string }) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.FORGET_PASSWORD;
    const response = await api.post(endpoint, data);

    console.log(response, 'API---Response---> forgetPassword');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data;
      showToast('success', responseData.message);
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> forgetPassword', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

export const resetPassword = async (
  data: { password: string },
  id: string,
  token: string,
  module: string
) => {
  try {
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.RESET_PASSWORD;
    const response = await api.put(`${endpoint}/${id}/${token}`, data);

    console.log(response, 'API---Response---> resetPassword');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data;
      showToast('success', responseData.message);
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> forgetPassword', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

export const getUserCredentials = async (module: string) => {
  try {
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.USER_DETAILS;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getUserCredentials');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getUserCredentials', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const createNewRoleUser = async (data: {
  contactNumbers: string;
  email: string;
  password: string;
  userId: string;
}) => {
  try {
    const response = await api.patch('/register-user', data);

    console.log(response, 'API---Response---> createNewRoleUser');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> createNewRoleUser', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

// Candidate Modules APIs

export const registerCandidate = async (data: {
  cnic: string;
  email: string;
  password: string;
  contactNumbers: string[];
}) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.REGISTER;
    const response = await api.post(endpoint, data);

    console.log(response, 'API---Response---> registerCandidate');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.data;
      showToast('success', response.data.message || 'Registration successful');
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> registerCandidate', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

export const uploadCandidateFile = async (file: File, fileDirName: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.UPLOAD_FILE;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileDirName', fileDirName);

    const response = await api.post(endpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    console.log(response, 'API---Response---> uploadCandidateFile');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      return response.data.data;
    } else {
      showToast('error', 'File upload failed');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> uploadCandidateFile', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

export const updateCandidateProfile = async (data: unknown) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.UPDATE_PROFILE;
    const response = await api.put(endpoint, data);

    console.log(response, 'API---Response---> updateCandidateProfile');
    if (response.status === 200 && response.data?.success) {
      showToast('success', response.data.message);
      return response.data;
    } else {
      showToast('error', 'Profile update failed');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> updateCandidateProfile', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

// Party Modules APIs
export const getPartyNames = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.PARTY;
    const response = await api.get(`${endpoint}/names`);

    console.log(response, 'API---Response---> getPartyNames');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getPartyNames', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const registerParty = async (data: {
  cnicNumber: string | null;
  name: string;
  position: string[];
  symbol: string;
}) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.PARTY;
    const response = await api.post(endpoint, data);

    console.log(response, 'API---Response---> registerParty');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.data;
      showToast('success', response.data.message || 'Party registration successful');
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
      return null;
    }
  } catch (error) {
    console.log('API---Catch---> registerParty', error);
    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    return null;
  }
};

export const getParty = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.PARTY;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getParty');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getParty', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updateParty = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.PARTY;
    const response = await api.put(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> updateParty');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updateParty', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const deleteParty = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.PARTY;
    const response = await api.delete(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> deleteParty');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      showToast('success', responseData);
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> deleteParty', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

// Candidate Modules APIs (For EC)
export const getCandidates = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.CANDIDATE;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getCandidates');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getCandidates', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updateCandidateStatus = async (
  data: { status: string; rejectionReason?: string },
  id: string
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.CANDIDATE;
    const response = await api.patch(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> updateCandidateStatus');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      showToast('success', responseData);
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updateCandidateStatus', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

// Admin Modules APIs
export const createNewAdmin = async (data: { name: string; email: string; password: string }) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.CREATE_ADMIN;
    const response = await api.post(endpoint, data);

    console.log(response, 'API---Response---> createNewAdmin');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> createNewAdmin', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getAdmins = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.GET_ADMINS;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getAdmins');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getAdmins', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

// Elections Modules APIs
export const getElections = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.ELECTIONS_ROUTES;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getElections');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getElections', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getSingleElection = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.ELECTIONS_ROUTES;
    const response = await api.get(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> getSingleElection');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getSingleElection', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const createElection = async (data: {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
}) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.ELECTIONS_ROUTES;
    const response = await api.post(endpoint, data);

    console.log(response, 'API---Response---> createElection');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> createElection', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updateElection = async (
  data: { title: string; description: string; startDate: string; endDate: string },
  id: string
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.ELECTIONS_ROUTES;
    const response = await api.put(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> updateElection');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updateElection', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const deleteElection = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.ELECTIONS_ROUTES;
    const response = await api.delete(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> deleteElection');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      showToast('success', responseData);
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> deleteElection', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updateElectionStatus = async (status: string, id: string, reinitialize: boolean) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.ELECTIONS_ROUTES;
    const response = await api.put(`${endpoint}/${id}`, { status, reinitialize: reinitialize ? true : false });

    console.log(response, 'API---Response---> updateElectionStatus');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      showToast('success', responseData);
      return null;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updateElectionStatus', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

// Users Modules APIs
export const getUsers = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.GET_USERS;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getUsers');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getUsers', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getUsersRoleWiseOnly = async (role: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.GET_USERS;
    const response = await api.get(`${endpoint}?role=${role}`);

    console.log(response, 'API---Response---> getUsersRoleWiseOnly');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getUsersRoleWiseOnly', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const assigningNewEcommissionerRole = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.ASSIGN_E_C_ROLE;
    const response = await api.patch(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> AssigningNewEcommissionerRole');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> AssigningNewEcommissionerRole', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status == 401) {
      userUnAuth();
    }
    return err.message;
  }
};

export const assigningNewPollingOfficerRole = async (
  id: string,
  data: { role: string; electionId: string }
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.ASSIGN_P_O_ROLE;
    const response = await api.patch(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> assigningNewPollingOfficerRole');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> assigningNewPollingOfficerRole', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status == 401) {
      userUnAuth();
    }
    return err.message;
  }
};

export const assigningNewElectionAgentRole = async (
  id: string,
  data: { role: string; electionId: string }
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.ASSIGN_E_A_ROLE;
    const response = await api.patch(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> assigningNewPollingOfficerRole');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> assigningNewPollingOfficerRole', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status == 401) {
      userUnAuth();
    }
    return err.message;
  }
};

export const generateLink = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.GENERATE_LINK;
    const response = await api.get(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> generateLink');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> generateLink', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status == 401) {
      userUnAuth();
    }
    return err.message;
  }
};

// District Modules APIs
export const getDistricts = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.DISTRICT;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getDistricts');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getDistricts', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getDistrictNames = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.DISTRICT;
    const response = await api.get(`${endpoint}/names`);

    console.log(response, 'API---Response---> getDistrictNames');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getDistrictNames', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getSingleDistrict = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.DISTRICT;
    const response = await api.get(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> getSingleDistrict');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getSingleDistrict', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const createDistrict = async (data: { name: string; city: string }) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.DISTRICT;
    const response = await api.post(endpoint, data);

    console.log(response, 'API---Response---> createDistrict');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> createDistrict', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updateDistrict = async (
  data: {
    name: string;
    city: string;
  },
  id: string
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.DISTRICT;
    const response = await api.put(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> updateDistrict');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updateDistrict', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const deleteDistrict = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.DISTRICT;
    const response = await api.delete(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> deleteDistrict');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      showToast('success', responseData);
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> deleteDistrict', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

// Polling Station Modules APIs
export const getPollingStations = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_STATION;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getPollingStations');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getPollingStations', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getPollingStationNames = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_STATION;
    const response = await api.get(`${endpoint}/names`);

    console.log(response, 'API---Response---> getPollingStationNames');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getPollingStationNames', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getSinglePollingStations = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_STATION;
    const response = await api.get(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> getSinglePollingStations');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getSinglePollingStations', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const createPollingStation = async (data: {
  name: string;
  status: string;
  electionId: string;
  address: {
    area: string;
    location: string;
  };
  districtId: string;
}) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_STATION;
    const response = await api.post(endpoint, data);

    console.log(response, 'API---Response---> createPollingStation');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> createPollingStation', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updatePollingStation = async (
  data: {
    name: string;
    status: string;
    electionId: string;
    address: {
      area: string;
      location: string;
    };
    districtId: string;
  },
  id: string
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_STATION;
    const response = await api.put(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> updatePollingStation');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updatePollingStation', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const deletePollingStation = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_STATION;
    const response = await api.delete(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> deletePollingStation');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      showToast('success', responseData);
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> deletePollingStation', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

// Polling Officer Modules APIs
export const getPollingOfficers = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_OFFICER;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getPollingOfficers');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getPollingOfficers', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getSinglePollingOfficer = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_OFFICER;
    const response = await api.get(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> getSinglePollingOfficer');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getSinglePollingOfficer', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updatePollingOfficer = async (
  data: {
    userId: string;
    stationId: string;
    electionId: string;
    status: string;
  },
  id: string
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_OFFICER;
    const response = await api.put(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> updatePollingOfficer');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updatePollingOfficer', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const deletePollingOfficer = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_OFFICER;
    const response = await api.delete(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> deletePollingOfficer');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      showToast('success', responseData);
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> deletePollingOfficer', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

// Polling Agent Modules APIs
export const getPollingAgents = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_AGENT;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getPollingAgents');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getPollingAgents', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getSinglePollingAgent = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_AGENT;
    const response = await api.get(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> getSinglePollingAgent');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getSinglePollingAgent', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updatePollingAgent = async (
  data: {
    userId: string;
    stationId: string;
    electionId: string;
    status: string;
  },
  id: string
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_AGENT;
    const response = await api.put(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> updatePollingAgent');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updatePollingAgent', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const deletePollingAgent = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.POLLING_AGENT;
    const response = await api.delete(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> deletePollingAgent');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      showToast('success', responseData);
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> deletePollingAgent', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

// Voters Modules APIs
export const getVoters = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.VOTER;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getVoters');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getVoters', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getSingleVoter = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.VOTER;
    const response = await api.get(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> getSingleVoter');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getSingleVoter', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updateVoter = async (
  data: {
    _id: string;
    voterStationId: string;
    electionId: string;
    canVote: boolean;
  },
  id: string
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.VOTER;
    const response = await api.put(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> updateVoter');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updateVoter', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

// Complaint box
export const getComplaints = async () => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.COMPLAINT_BOX;
    const response = await api.get(endpoint);

    console.log(response, 'API---Response---> getComplaints');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getComplaints', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    if (err.status != 404) {
      showToast('error', err.message);
    }
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const getSingleComplaint = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.COMPLAINT_BOX;
    const response = await api.get(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> getSingleComplaint');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.data;
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> getSingleComplaint', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const createComplaint = async (data: {
  complaintTitle: string;
  description: string | null;
  category: string;
  againstType: string;
  againstName: string;
  electionId: string;
}) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.COMPLAINT_BOX;
    const response = await api.post(endpoint, data);

    console.log(response, 'API---Response---> createComplaint');
    if ((response.status === 200 || response.status === 201) && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> createComplaint', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const updateComplaint = async (
  data: {
    complaintTitle: string;
    description: string | null;
    category: string;
    againstType: string;
    againstName: string;
    electionId: string;
    status: string;
    resolutionDetails?: string | null;
  },
  id: string
) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.COMPLAINT_BOX;
    const response = await api.put(`${endpoint}/${id}`, data);

    console.log(response, 'API---Response---> updateComplaint');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      return responseData;
    } else {
      userUnAuth('Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> updateComplaint', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};

export const deleteComplaint = async (id: string) => {
  try {
    const module = getWebModuleRoute(window.location.pathname);
    const endpoint = apiRoutes[module as keyof typeof apiRoutes]?.COMPLAINT_BOX;
    const response = await api.delete(`${endpoint}/${id}`);

    console.log(response, 'API---Response---> deleteComplaint');
    if (response.status === 200 && response.data?.success) {
      const responseData = response.data.message;
      showToast('success', responseData);
      return responseData;
    } else {
      showToast('error', 'Something Went Wrong!');
    }
  } catch (error) {
    console.log('API---Catch---> deleteComplaint', error);

    const err: { status: number; message: string } = handleApiErrorMsg(error);
    showToast('error', err.message);
    if (err.status == 401) {
      userUnAuth();
    }
    return null;
  }
};
