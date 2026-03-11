// Models
import Party from '../../models/PartyModel.js';
import User from '../../models/UserModel.js';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields } from '../../utils/helperFunctions.js';

const createParty = async (req, res) => {
  const { name, symbol, position, cnicNumber } = req.body;

  const validationErrorMessage = validateRequiredFields(req.body, [
    'name',
    'symbol',
    'position',
    'cnicNumber'
  ]);
  if (validationErrorMessage) return ErrorHandler(validationErrorMessage, 400, res);

  const user = await User.findOne({ cnicNumber });
  if (!user) return ErrorHandler('User not found', 404, res);

  if (user.role.includes('Founder')) return ErrorHandler('User is already a founder', 400, res);

  user.role.push('Founder');
  const result = await user.save();
  if (!result) return ErrorHandler('Failed to update founder role', 500, res);

  // Create party
  const party = await Party.create({
    name,
    symbol,
    founder: `${user?.firstName} ${user?.lastName}`,
    position,
    createdBy: user?._id || null
  });

  return SuccessHandler(party, 201, res, 'Party created successfully');
};

export default {
  createParty
};
