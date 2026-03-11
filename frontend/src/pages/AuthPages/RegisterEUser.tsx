import PageMeta from '../../components/common/PageMeta';
// import AuthLayout from './AuthPageLayout';
import RegisterEUserForm from '@comps/auth/RegisterEUserForm';

export default function RegisterEUser() {
  return (
    <>
      <PageMeta title="Register" description="" />
      {/* <AuthLayout> */}
      <RegisterEUserForm />
      {/* </AuthLayout> */}
    </>
  );
}
