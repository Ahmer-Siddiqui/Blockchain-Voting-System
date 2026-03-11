export interface ApiRoutes {
  admin: ApiRoutesGroup;
  'e-commissioner': ApiRoutesGroup;
  'e-officer': ApiRoutesGroup;
  'e-candidate': ApiRoutesGroup;
  'e-agent': ApiRoutesGroup;
  user: ApiRoutesGroup;
}

interface ApiRoutesGroup {
  [key: string]: string; // allows unlimited dynamic route keys
}

export interface User {
  _id: string;
  profilePic?: string;
  firstName: string;
  lastName: string;
  age?: number;
  email: string;
  dateOfBirth?: Date;
  cnicNumber?: string;
  gender?: string;
  electionId?: string;
  contactNumbers?: [string];
  voterStationId?: {
    name: string;
    _id: string;
  };
  canVote?: boolean;
  voterVerification?: {
    deviceId: string;
    cnicPicture: string;
    IsVoted: boolean;
  };
}

export interface Candidate {
  _id: string;
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    contactNumbers: string[];
    cnicNumber: string;
  };
  party: string;
  symbol: string;
  position: 'NA' | 'PP';
  documents: {
    nomination_form: string;
    tax_return: string;
    affidavit: string;
    criminal_record: string;
    party_letter: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  approvedBy?: {
    firstName: string;
    lastName: string;
  };
}

export interface PollingStation {
  _id: string;
  name: string;
  address: {
    location: string;
    area: string;
    district: string;
    city: string;
  };
  electionId: {
    _id: string;
    title: string;
  };
  createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  status: string;
  createdAt: string;
  updatedAt: string;
}
