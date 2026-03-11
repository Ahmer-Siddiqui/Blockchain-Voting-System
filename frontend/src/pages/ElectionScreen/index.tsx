import PageMeta from '@comps/common/PageMeta';
import { getElectionResult, getDistrictTotalVoters, getCurrentElection } from '@utils/api_handle';
import { useEffect, useMemo, useState } from 'react';

const PROVINCE_MAP: Record<string, string> = {
  PS: 'Sindh',
  PP: 'Punjab',
  PK: 'Khyber Pakhtunkhwa',
  PB: 'Balochistan'
};

interface District {
  _id: string;
  name: string;
}

interface Party {
  _id: string;
  name: string;
  symbol: string;
}

interface User {
  _id: string;
  firstName: string;
  lastName: string;
}

interface Candidate {
  _id: string;
  userId: User;
  partyId: Party;
  districtIds: District[];
  position: string;
  voters: string[];
  currentDistrict?: string;
}

interface Election {
  _id: string;
  title: string;
  startDate: string;
  endDate: string;
  status: string;
}

interface DistrictVoters {
  districtId: string;
  totalVoters: number;
}

export default function ElectionScreen() {
  const [electionResult, setElectionResult] = useState<Candidate[]>([]);
  const [districtTotalVoters, setDistrictTotalVoters] = useState<DistrictVoters[]>([]);
  const [currentElection, setCurrentElection] = useState<Election | null>(null);

  const getElectionResultData = async () => {
    const data = await getElectionResult();
    setElectionResult(Array.isArray(data) ? data : []);
  };
  const getDistrictTotalVotersData = async () => {
    const data = await getDistrictTotalVoters();
    setDistrictTotalVoters(Array.isArray(data) ? data : []);
  };
  const getCurrentElectionData = async () => {
    const data = await getCurrentElection();
    setCurrentElection(data);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      getElectionResultData();
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    getElectionResultData();
    getDistrictTotalVotersData();
    getCurrentElectionData();
  }, []);

  const groupedResults = useMemo(() => {
    if (!Array.isArray(electionResult) || !electionResult?.length) return {};

    const provinces: Record<string, Record<string, Candidate[]>> = {
      Sindh: {},
      Punjab: {},
      'Khyber Pakhtunkhwa': {},
      Balochistan: {}
    };

    electionResult?.forEach((candidate) => {
      const position = candidate?.position;
      const provinceName = PROVINCE_MAP[position];

      candidate?.districtIds?.forEach((district: District) => {
        const districtName = district?.name;
        let targetProvince = provinceName;

        if (position === 'NA') {
          const provincialCandidate = electionResult.find(
            (c) =>
              c?.position !== 'NA' && c?.districtIds.some((d: District) => d?.name === districtName)
          );
          if (provincialCandidate) {
            targetProvince = PROVINCE_MAP[provincialCandidate.position];
          }
        }

        if (targetProvince && provinces[targetProvince]) {
          if (!provinces[targetProvince][districtName]) {
            provinces[targetProvince][districtName] = [];
          }
          provinces[targetProvince][districtName].push({
            ...candidate,
            currentDistrict: districtName
          });
        }
      });
    });

    return provinces;
  }, [electionResult]);

  const getWinner = (candidates: Candidate[], position: string) => {
    const positionCandidates = candidates.filter((c) => c.position === position);
    if (!positionCandidates.length) return null;
    const winner = positionCandidates.reduce((prev, current) =>
      prev.voters.length > current.voters.length ? prev : current
    );
    return winner.voters.length > 0 ? winner : null;
  };

  return (
    <>
      <PageMeta title="Election Result" description="Election Result" />
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            {currentElection?.title || 'Election Result'}
          </h1>

          {Object.entries(groupedResults).map(([province, districts]) => (
            <div key={province} className="mb-12">
              <h2 className="text-2xl font-bold text-blue-800 border-b-2 border-blue-200 pb-2 mb-6">
                {province} Province
              </h2>

              {Object.entries(districts).map(([districtName, candidates]) => {
                const naWinner = getWinner(candidates, 'NA');
                const provincialWinner = getWinner(
                  candidates,
                  Object.keys(PROVINCE_MAP).find((k) => PROVINCE_MAP[k] === province) || ''
                );
                const totalDistrictVoters = Array.isArray(districtTotalVoters)
                  ? districtTotalVoters.find(
                      (d) =>
                        d.districtId ===
                        candidates[0].districtIds.find((di: District) => di.name === districtName)
                          ?._id
                    )?.totalVoters || 0
                  : 0;

                return (
                  <div
                    key={districtName}
                    className="mb-8 bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100"
                  >
                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                      <h3 className="text-xl font-semibold text-gray-800">
                        {districtName} District
                      </h3>
                      <span className="text-sm font-medium text-gray-500">
                        Total Voters: {totalDistrictVoters}
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                            <th className="px-6 py-3 font-semibold">Candidate</th>
                            <th className="px-6 py-3 font-semibold">Party</th>
                            <th className="px-6 py-3 font-semibold">Symbol</th>
                            <th className="px-6 py-3 font-semibold">Position</th>
                            <th className="px-6 py-3 font-semibold text-center">Votes</th>
                            <th className="px-6 py-3 font-semibold text-center">Result</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {candidates
                            .sort((a, b) => b.voters.length - a.voters.length)
                            .map((candidate: Candidate) => {
                              const isWinner =
                                candidate.position === 'NA'
                                  ? naWinner?._id === candidate._id
                                  : provincialWinner?._id === candidate._id;

                              const hasWinner =
                                candidate.position === 'NA' ? !!naWinner : !!provincialWinner;

                              return (
                                <tr
                                  key={candidate._id}
                                  className="hover:bg-gray-50 transition-colors"
                                >
                                  <td className="px-6 py-4">
                                    <div className="font-medium text-gray-900">
                                      {candidate.userId.firstName} {candidate.userId.lastName}
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-gray-600">
                                    {candidate.partyId.name}
                                  </td>
                                  <td className="px-6 py-4">
                                    <img
                                      src={candidate.partyId.symbol}
                                      alt={candidate.partyId.name}
                                      className="w-10 h-10 object-contain rounded bg-gray-50 p-1"
                                    />
                                  </td>
                                  <td className="px-6 py-4">
                                    <span
                                      className={`px-2 py-1 rounded-full text-xs font-bold ${candidate.position === 'NA' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}
                                    >
                                      {candidate.position}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-center font-semibold text-gray-700">
                                    {candidate.voters.length}
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    {hasWinner ? (
                                      isWinner ? (
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                          Winner
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600">
                                          Runner-up
                                        </span>
                                      )
                                    ) : (
                                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                                        No Votes
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
