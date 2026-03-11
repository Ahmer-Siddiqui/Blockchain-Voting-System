import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getElectionResult, getDistrictTotalVoters, getCurrentElection } from './api_handle';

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

const groupResults = (
  electionResult: Candidate[]
): Record<string, Record<string, Candidate[]>> => {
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
};

const getWinner = (candidates: Candidate[], position: string) => {
  const positionCandidates = candidates.filter((c) => c.position === position);
  if (!positionCandidates.length) return null;
  const winner = positionCandidates.reduce((prev, current) =>
    prev.voters.length > current.voters.length ? prev : current
  );
  return winner.voters.length > 0 ? winner : null;
};

export const generateElectionResultPDF = async (): Promise<boolean> => {
  try {
    // Fetch all required data
    const [electionResult, districtTotalVoters, currentElection] = await Promise.all([
      getElectionResult(),
      getDistrictTotalVoters(),
      getCurrentElection()
    ]);

    if (!electionResult || !Array.isArray(electionResult) || electionResult.length === 0) {
      console.error('No election results found');
      return false;
    }

    const groupedResults = groupResults(electionResult as Candidate[]);
    const doc = new jsPDF();

    // Title
    const title = (currentElection as Election)?.title || 'Election Result';
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(title, doc.internal.pageSize.getWidth() / 2, 20, { align: 'center' });

    // Date
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, doc.internal.pageSize.getWidth() / 2, 28, {
      align: 'center'
    });

    let yPosition = 40;

    Object.entries(groupedResults).forEach(([province, districts]) => {
      if (Object.keys(districts).length === 0) return;

      // Check if we need a new page
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      // Province Header
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 64, 175); // Blue color
      doc.text(`${province} Province`, 14, yPosition);
      yPosition += 8;

      // Draw line under province header
      doc.setDrawColor(191, 219, 254);
      doc.setLineWidth(0.5);
      doc.line(14, yPosition, doc.internal.pageSize.getWidth() - 14, yPosition);
      yPosition += 10;

      Object.entries(districts).forEach(([districtName, candidates]) => {
        // Check if we need a new page
        if (yPosition > 230) {
          doc.addPage();
          yPosition = 20;
        }

        const naWinner = getWinner(candidates as Candidate[], 'NA');
        const provincialWinner = getWinner(
          candidates as Candidate[],
          Object.keys(PROVINCE_MAP).find((k) => PROVINCE_MAP[k] === province) || ''
        );

        const totalDistrictVoters = Array.isArray(districtTotalVoters)
          ? (districtTotalVoters as DistrictVoters[]).find(
              (d) =>
                d.districtId ===
                (candidates as Candidate[])[0].districtIds.find(
                  (di: District) => di.name === districtName
                )?._id
            )?.totalVoters || 0
          : 0;

        // District Header
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(31, 41, 55); // Gray-800
        doc.text(`${districtName} District`, 14, yPosition);

        // Total Voters
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(107, 114, 128); // Gray-500
        doc.text(`Total Voters: ${totalDistrictVoters}`, doc.internal.pageSize.getWidth() - 14, yPosition, {
          align: 'right'
        });
        yPosition += 6;

        // Prepare table data
        const sortedCandidates = [...(candidates as Candidate[])].sort(
          (a, b) => b.voters.length - a.voters.length
        );

        const tableData = sortedCandidates.map((candidate) => {
          const isWinner =
            candidate.position === 'NA'
              ? naWinner?._id === candidate._id
              : provincialWinner?._id === candidate._id;

          const hasWinner = candidate.position === 'NA' ? !!naWinner : !!provincialWinner;

          let result = 'No Votes';
          if (hasWinner) {
            result = isWinner ? 'Winner' : 'Runner-up';
          }

          return [
            `${candidate.userId.firstName} ${candidate.userId.lastName}`,
            candidate.partyId.name,
            candidate.position,
            candidate.voters.length.toString(),
            result
          ];
        });

        // Generate table
        autoTable(doc, {
          startY: yPosition,
          head: [['Candidate', 'Party', 'Position', 'Votes', 'Result']],
          body: tableData,
          theme: 'striped',
          headStyles: {
            fillColor: [249, 250, 251],
            textColor: [75, 85, 99],
            fontSize: 9,
            fontStyle: 'bold'
          },
          bodyStyles: {
            fontSize: 8,
            textColor: [55, 65, 81]
          },
          columnStyles: {
            0: { cellWidth: 45 },
            1: { cellWidth: 40 },
            2: { cellWidth: 25, halign: 'center' },
            3: { cellWidth: 20, halign: 'center' },
            4: { cellWidth: 30, halign: 'center' }
          },
          didParseCell: function (data) {
            if (data.section === 'body' && data.column.index === 4) {
              const value = data.cell.raw as string;
              if (value === 'Winner') {
                data.cell.styles.textColor = [22, 101, 52]; // Green
                data.cell.styles.fontStyle = 'bold';
              } else if (value === 'Runner-up') {
                data.cell.styles.textColor = [75, 85, 99]; // Gray
              } else {
                data.cell.styles.textColor = [161, 98, 7]; // Yellow/Orange
              }
            }
            if (data.section === 'body' && data.column.index === 2) {
              const value = data.cell.raw as string;
              if (value === 'NA') {
                data.cell.styles.textColor = [88, 28, 135]; // Purple
                data.cell.styles.fontStyle = 'bold';
              } else {
                data.cell.styles.textColor = [29, 78, 216]; // Blue
                data.cell.styles.fontStyle = 'bold';
              }
            }
          },
          margin: { left: 14, right: 14 }
        });

        // Get final Y position after table
        yPosition = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 15;
      });

      yPosition += 5;
    });

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(156, 163, 175);
      doc.text(
        `Page ${i} of ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    // Download the PDF
    const fileName = `Election_Result_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);

    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    return false;
  }
};

