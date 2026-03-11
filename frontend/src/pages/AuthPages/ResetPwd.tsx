import PageMeta from '../../components/common/PageMeta';
// import AuthLayout from './AuthPageLayout';
import ResetPasswordForm from '@comps/auth/ResetPasswordForm';

export default function ResetPwd() {
  return (
    <>
      <PageMeta title="Reset Password" description="" />
      {/* <AuthLayout> */}
      <ResetPasswordForm />
      {/* </AuthLayout> */}
    </>
  );
}
