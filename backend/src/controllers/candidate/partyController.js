// Models
import Party from '../../models/PartyModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

// Get Party Names
const getPartyNames = async (req, res) => {
  const parties = await Party.find({ approvedBy: { $ne: null } })
    .select('name position')
    .lean();
  if (parties?.length === 0) return ErrorHandler('Parties not found', 404, res);

  const updatedDetails = parties.map((party) => {
    return {
      label: `${party?.name || '-'}`,
      value: party._id,
      position:
        party?.position && party?.position.length > 0
          ? party?.position.map((position) => {
              return {
                label: position,
                value: position
              };
            })
          : []
    };
  });

  return SuccessHandler(updatedDetails, 200, res, 'Parties retreived successfully');
};

export default { getPartyNames };
