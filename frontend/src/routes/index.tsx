import { Navigate } from 'react-router';
import SignIn from '../pages/AuthPages/SignIn';
import NotFound from '../pages/OtherPage/NotFound';
import UserProfiles from '@pages/UserProfiles';
import SignInAs from '@pages/AuthPages/SIgnInAs';
import ElectionTable from '@pages/Elections/Table';
import ElectionForm from '@pages/Elections/Form';
import AdminTable from '@pages/Admin/Table';
import AdminForm from '@pages/Admin/Form';
import UsersTable from '@pages/Users/Table';
import RegisterEUser from '@pages/AuthPages/RegisterEUser';
import PollingStationTable from '@pages/Polling-station/Table';
import PollingStationForm from '@pages/Polling-station/Form';
import PollingOfficerTable from '@pages/Polling-officer/Table';
import PollingOfficerForm from '@pages/Polling-officer/Form';
import VotersTable from '@pages/Voters/Table';
import VotersForm from '@pages/Voters/Form';
import ComplaintTable from '@pages/Complaint/Table';
import ComplaintForm from '@pages/Complaint/Form';
import RegisterCandidate from '@pages/AuthPages/RegisterCandidate';
import ProfileUpdate from '../pages/Candidate/ProfileUpdate';
import CandidateTable from '@pages/Candidate/Table';
import DistrictTable from '@pages/Districts/Table';
import DistrictForm from '@pages/Districts/Form';
import PartyTable from '@pages/Party/Table';
import PollingAgentTable from '@pages/Polling-agent/Table';
import PollingAgentForm from '@pages/Polling-agent/Form';

// Dashboard imports - module-wise dashboards
import AdminDashboard from '@pages/Dashboard/AdminDashboard';
import CommissionerDashboard from '@pages/Dashboard/CommissionerDashboard';
import OfficerDashboard from '@pages/Dashboard/OfficerDashboard';
import CandidateDashboard from '@pages/Dashboard/CandidateDashboard';
import AgentDashboard from '@pages/Dashboard/AgentDashboard';
import ElectionScreen from '@pages/ElectionScreen';
import ForgetPwd from '@pages/AuthPages/ForgetPwd';
import ResetPwd from '@pages/AuthPages/ResetPwd';
// import SignUp from '@pages/AuthPages/SignUp';

const publicRoutes = [
  // Login Routes
  { path: '/login', component: <SignInAs /> },
  { path: '/admin/login', component: <SignIn /> },
  { path: '/e-commissioner/login', component: <SignIn /> },
  { path: '/e-officer/login', component: <SignIn /> },
  { path: '/e-candidate/login', component: <SignIn /> },
  { path: '/e-agent/login', component: <SignIn /> },
  // Forget Password Routes
  { path: '/admin/forgot-password', component: <ForgetPwd /> },
  { path: '/e-commissioner/forgot-password', component: <ForgetPwd /> },
  { path: '/e-officer/forgot-password', component: <ForgetPwd /> },
  { path: '/e-candidate/forgot-password', component: <ForgetPwd /> },
  { path: '/e-agent/forgot-password', component: <ForgetPwd /> },
  { path: "/forgot-password", component: <ForgetPwd /> },
  // Register Routes
  { path: '/register-user', component: <RegisterEUser /> },
  { path: '/e-candidate/register', component: <RegisterCandidate type="register" /> },
  { path: '/user/create-party', component: <RegisterCandidate type="create-party" /> },
  // Election Screen Routes
  { path: '/result-dashboard', component: <ElectionScreen /> },


  { path: '/reset-password', component: <ResetPwd /> },
  { path: '*', component: <NotFound /> }
];

const protectedRoutes = [
  // Dashboard Routes - Module-wise dashboards for each user type
  { path: '/', component: <Navigate to="/admin/dashboard" replace /> },
  { path: '/admin/dashboard', component: <AdminDashboard /> },
  { path: '/e-commissioner/dashboard', component: <CommissionerDashboard /> },
  { path: '/e-officer/dashboard', component: <OfficerDashboard /> },
  { path: '/e-candidate/dashboard', component: <CandidateDashboard /> },
  { path: '/e-agent/dashboard', component: <AgentDashboard /> },

  // Profile Rotes
  { path: '/admin/profile', component: <UserProfiles /> },
  { path: '/e-commissioner/profile', component: <UserProfiles /> },
  { path: '/e-officer/profile', component: <UserProfiles /> },
  { path: '/e-candidate/profile', component: <UserProfiles /> },
  { path: '/e-agent/profile', component: <UserProfiles /> },

  // Admin Rotes
  { path: '/admin/admins', component: <AdminTable /> },
  { path: '/admin/admins/create', component: <AdminForm /> },

  // Election Rotes
  // admin
  { path: '/admin/elections', component: <ElectionTable /> },
  { path: '/admin/elections/create', component: <ElectionForm /> },
  { path: '/admin/elections/update', component: <ElectionForm /> },
  // e-commissioner
  { path: '/e-commissioner/elections', component: <ElectionTable /> },

  // Users Rotes
  { path: '/admin/users', component: <UsersTable /> },
  { path: '/e-commissioner/users', component: <UsersTable /> },
  { path: '/e-candidate/users', component: <UsersTable /> },

  // Candidate Routes
  // admin
  { path: '/admin/candidates', component: <CandidateTable /> },
  // e-commissioner
  { path: '/e-commissioner/candidates', component: <CandidateTable /> },

  // Party Routes
  // admin
  { path: '/admin/party', component: <PartyTable /> },
  // e-commissioner
  { path: '/e-commissioner/party', component: <PartyTable /> },

  // District Routes
  // admin
  { path: '/admin/districts', component: <DistrictTable /> },
  // e-commissioner
  { path: '/e-commissioner/districts', component: <DistrictTable /> },
  { path: '/e-commissioner/districts/create', component: <DistrictForm /> },
  { path: '/e-commissioner/districts/update', component: <DistrictForm /> },

  // Polling Station Rotes
  // admin
  { path: '/admin/polling-station', component: <PollingStationTable /> },
  // e-commissioner
  { path: '/e-commissioner/polling-station', component: <PollingStationTable /> },
  { path: '/e-commissioner/polling-station/create', component: <PollingStationForm /> },
  { path: '/e-commissioner/polling-station/update', component: <PollingStationForm /> },

  // Polling Officer Rotes
  // admin
  { path: '/admin/polling-officer', component: <PollingOfficerTable /> },
  // e-commissioner
  { path: '/e-commissioner/polling-officer', component: <PollingOfficerTable /> },
  { path: '/e-commissioner/polling-officer/update', component: <PollingOfficerForm /> },

  // Polling Agent Rotes
  // admin
  { path: '/admin/polling-agent', component: <PollingAgentTable /> },
  // e-commissioner
  { path: '/e-commissioner/polling-agent', component: <PollingAgentTable /> },
  // e-candidate
  { path: '/e-candidate/polling-agent', component: <PollingAgentTable /> },
  { path: '/e-candidate/polling-agent/update', component: <PollingAgentForm /> },

  // Voters Rotes
  // admin
  { path: '/admin/voters', component: <VotersTable /> },
  // e-commissioner
  { path: '/e-commissioner/voters', component: <VotersTable /> },
  { path: '/e-commissioner/voter/update', component: <VotersForm /> },
  // e-officer
  { path: '/e-officer/voters', component: <VotersTable /> },
  { path: '/e-officer/voter/update', component: <VotersForm /> },

  // Complaint Rotes
  // admin
  { path: '/admin/complaint-box', component: <ComplaintTable /> },
  // e-commissioner
  { path: '/e-commissioner/complaint-box', component: <ComplaintTable /> },
  { path: '/e-commissioner/complaint-box/update', component: <ComplaintForm /> },
  // e-officer
  { path: '/e-officer/complaint-box', component: <ComplaintTable /> },
  { path: '/e-officer/complaint-box/create', component: <ComplaintForm /> },
  { path: '/e-officer/complaint-box/update', component: <ComplaintForm /> },
  // e-candidate
  { path: '/e-candidate/complaint-box', component: <ComplaintTable /> },
  { path: '/e-candidate/complaint-box/create', component: <ComplaintForm /> },
  { path: '/e-candidate/complaint-box/update', component: <ComplaintForm /> },

  // e-agent Rotes
  { path: '/e-agent/complaint-box', component: <ComplaintTable /> },
  { path: '/e-agent/complaint-box/create', component: <ComplaintForm /> },
  { path: '/e-agent/complaint-box/update', component: <ComplaintForm /> },

  // e-candidate Profile Update Rotes
  { path: '/e-candidate/profile-update', component: <ProfileUpdate /> }
];

export { publicRoutes, protectedRoutes };
