// Models
import Party from '../../models/PartyModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';

const getParty = async (req, res) => {
  const party = await Party.find()
    .populate('createdBy', 'firstName lastName')
    .populate({
      path: 'approvedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .lean();
  if (party?.length === 0) return ErrorHandler('Parties not found', 404, res);

  const formattedParty = party.map((item) => {
    return {
      ...item,
      approvedBy: item.approvedBy?.userId
    };
  });

  return SuccessHandler(formattedParty, 200, res, 'Parties found successfully');
};

const getPartyById = async (req, res) => {
  const { id } = req.params;

  const party = await Party.findById(id)
    .populate('createdBy', 'firstName lastName')
    .populate({
      path: 'approvedBy',
      select: 'userId',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    })
    .lean();
  if (!party) return ErrorHandler('Party not found', 404, res);

  return SuccessHandler(
    {
      ...party,
      approvedBy: party.approvedBy?.userId
    },
    200,
    res,
    'Party found successfully'
  );
};

export default {
  getParty,
  getPartyById
};
