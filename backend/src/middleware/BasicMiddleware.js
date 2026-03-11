import mongoose from 'mongoose';
import ErrorHandler from '../utils/apiHandlers/ErrorHandler.js';
import Election from '../models/ElectionModel.js';
import env from '../config/env.js';

const MODE = env('NODE_ENV');

const DevAccessAPIOnly = (req, res, next) => {
  // if (MODE === "dev") {
  next();
  // } else {
  //   return ErrorHandler("You cannot access this API", 401, res);
  // }
};

const paramIdChecker = async (req, res, next) => {
  try {
    const id = req?.params?.id;
    const userId = req?.params?.userId;
    if (
      (id && !mongoose.Types.ObjectId.isValid(id)) ||
      (userId && !mongoose.Types.ObjectId.isValid(userId))
    )
      return ErrorHandler('Mongoose Id not Found', 400, res);
    next();
  } catch (error) {
    console.log('Error:', error);
    return ErrorHandler('Internal server error', 500, res);
  }
};

const checkElectionCompleted = async (req, res, next) => {
  let election = await Election.findOne({ status: 'running' });
  if (!election) return ErrorHandler('Voting is closed', 403, res);

  if (new Date() > election?.endDate) {
    election.status = 'completed';
    const result = await election.save();
    if (!result) return ErrorHandler('Election not updated');
  }

  if (election?.status === 'running') return next();
  else return ErrorHandler('Voting is closed', 403, res);
};

export { DevAccessAPIOnly, paramIdChecker, checkElectionCompleted };
