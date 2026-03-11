import CreatePartyForm from '@comps/auth/CreatePartyForm';
import RegisterCandidateForm from '@comps/auth/RegisterCandidateForm';
import PageMeta from '@comps/common/PageMeta';

export default function RegisterEUser({ type }: { type: 'register' | 'create-party' }) {
  return (
    <>
      <PageMeta title="Register Candidate" description="" />
      {/* <AuthLayout> */}
      {type == 'register' ? <RegisterCandidateForm /> : <CreatePartyForm />}
      {/* </AuthLayout> */}
    </>
  );
}
