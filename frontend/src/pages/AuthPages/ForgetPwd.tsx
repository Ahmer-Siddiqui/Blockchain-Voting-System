import PageMeta from '../../components/common/PageMeta';
// import AuthLayout from './AuthPageLayout';
import ForgetPasswordForm from '@comps/auth/ForgetPasswordForm';

export default function ForgetPwd() {
  return (
    <>
      <PageMeta title="Forget Password" description="" />
      {/* <AuthLayout> */}
      <ForgetPasswordForm />
      {/* </AuthLayout> */}
    </>
  );
}
