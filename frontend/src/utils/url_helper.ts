import { ApiRoutes } from './interfaces';

const adminUrl = '/admin';
const eCommissionerUrl = '/election-commission';
const eOfficerUrl = '/polling-officer';
const eCandidateUrl = '/candidate';
const eAgentUrl = '/election-agent';
const userUrl = '/user';

export const apiRoutes: ApiRoutes = {
  admin: {
    LOGIN: `${adminUrl}/login`,
    CHANGE_PASSWORD: `${adminUrl}/change-password`,
    FORGET_PASSWORD: `${adminUrl}/forget-password`,
    RESET_PASSWORD: `${adminUrl}/reset-password`,
    USER_DETAILS: `${adminUrl}/get-credentials`,
    CREATE_ADMIN: `${adminUrl}/create`,
    GET_ADMINS: `${adminUrl}/get-admins`,
    ELECTIONS_ROUTES: `${adminUrl}/election`,
    GET_USERS: `${adminUrl}/user`,
    ASSIGN_E_C_ROLE: `${adminUrl}/assign-role`,
    GENERATE_LINK: `${adminUrl}/role-link`,
    DISTRICT: `${adminUrl}/district`,
    POLLING_STATION: `${adminUrl}/polling-station`,
    POLLING_OFFICER: `${adminUrl}/polling-officer`,
    POLLING_AGENT: `${adminUrl}/election-agent`,
    VOTER: `${adminUrl}/voter`,
    COMPLAINT_BOX: `${adminUrl}/complaint`,
    CANDIDATE: `${adminUrl}/candidate`,
    PARTY: `${adminUrl}/party`,
  },
  'e-commissioner': {
    LOGIN: `${eCommissionerUrl}/login`,
    CHANGE_PASSWORD: `${eCommissionerUrl}/change-password`,
    FORGET_PASSWORD: `${eCommissionerUrl}/forget-password`,
    RESET_PASSWORD: `${eCommissionerUrl}/reset-password`,
    USER_DETAILS: `${eCommissionerUrl}/get-credentials`,
    GET_USERS: `${eCommissionerUrl}/user`,
    ELECTIONS_ROUTES: `${eCommissionerUrl}/election`,
    ASSIGN_P_O_ROLE: `${eCommissionerUrl}/assign-role`,
    GENERATE_LINK: `${eCommissionerUrl}/role-link`,
    DISTRICT: `${eCommissionerUrl}/district`,
    POLLING_STATION: `${eCommissionerUrl}/polling-station`,
    POLLING_OFFICER: `${eCommissionerUrl}/polling-officer`,
    POLLING_AGENT: `${eCommissionerUrl}/election-agent`,
    VOTER: `${eCommissionerUrl}/voter`,
    COMPLAINT_BOX: `${eCommissionerUrl}/complaint`,
    CANDIDATE: `${eCommissionerUrl}/candidate`,
    PARTY: `${eCommissionerUrl}/party`
  },
  'e-officer': {
    LOGIN: `${eOfficerUrl}/login`,
    CHANGE_PASSWORD: `${eOfficerUrl}/change-password`,
    FORGET_PASSWORD: `${eOfficerUrl}/forget-password`,
    RESET_PASSWORD: `${eOfficerUrl}/reset-password`,
    USER_DETAILS: `${eOfficerUrl}/get-credentials`,
    GET_USERS: `${eOfficerUrl}/user`,
    POLLING_STATION: `${eOfficerUrl}/polling-station`,
    VOTER: `${eOfficerUrl}/voter`,
    COMPLAINT_BOX: `${eOfficerUrl}/complaint`
  },
  'e-candidate': {
    LOGIN: `${eCandidateUrl}/login`,
    CHANGE_PASSWORD: `${eCandidateUrl}/change-password`,
    FORGET_PASSWORD: `${eCandidateUrl}/forget-password`,
    RESET_PASSWORD: `${eCandidateUrl}/reset-password`,
    USER_DETAILS: `${eCandidateUrl}/get-credentials`,
    GET_USERS: `${eCandidateUrl}/user`,
    DISTRICT: `${eCandidateUrl}/district`,
    REGISTER: `${eCandidateUrl}/register`,
    PARTY: `${eCandidateUrl}/party`,
    ASSIGN_E_A_ROLE: `${eCandidateUrl}/assign-role`,
    GENERATE_LINK: `${eCandidateUrl}/role-link`,
    UPLOAD_FILE: `${eCandidateUrl}/upload-file`,
    UPDATE_PROFILE: `${eCandidateUrl}/update-profile`,
    POLLING_AGENT: `${eCandidateUrl}/election-agent`,
    POLLING_STATION: `${eCandidateUrl}/polling-station`,
    COMPLAINT_BOX: `${eCandidateUrl}/complaint`
  },
  'e-agent': {
    LOGIN: `${eAgentUrl}/login`,
    CHANGE_PASSWORD: `${eAgentUrl}/change-password`,
    FORGET_PASSWORD: `${eAgentUrl}/forget-password`,
    RESET_PASSWORD: `${eAgentUrl}/reset-password`,
    USER_DETAILS: `${eAgentUrl}/get-credentials`,
    COMPLAINT_BOX: `${eAgentUrl}/complaint`,
    POLLING_STATION: `${eAgentUrl}/polling-station`
  },
  user: {
    PARTY: `${userUrl}/party`,
    UPLOAD_FILE: `${userUrl}/upload-file`
  }
};
