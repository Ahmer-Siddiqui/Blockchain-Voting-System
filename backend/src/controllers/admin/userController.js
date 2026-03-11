import User from '../../models/UserModel.js';
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
import { validateRequiredFields, isExistingObjectId } from '../../utils/helperFunctions.js';
import bcrypt from 'bcrypt';

const createUser = async (req, res) => {
  const { firstName, lastName, age, dateOfBirth, cnicNumber, address, gender } = req.body;
  console.log(req.body);

  const missingFields = validateRequiredFields(req.body, [
    'firstName',
    'lastName',
    'age',
    'dateOfBirth',
    'cnicNumber',
    'address',
    'gender'
  ]);
  if (missingFields) return ErrorHandler(missingFields, 400, res);

  const existingUser = await User.findOne({
    cnicNumber
  });
  if (existingUser) return ErrorHandler('User with given CNIC already exists', 400, res);

  // Create new user
  const user = await User.create({
    firstName,
    lastName,
    age,
    dateOfBirth,
    cnicNumber,
    address,
    gender
  });

  if (!user) return ErrorHandler('Failed to create user', 500, res);

  return SuccessHandler(user, 201, res, 'User created successfully!');
};

const getUsers = async (req, res) => {
  const users = await User.find({
    role: { $nin: ['ElectionAgent', 'PollingOfficer', 'Candidate', 'Founder'] }
  }).populate('voterStationId', 'stationName location');

  if (!users || users.length === 0) return ErrorHandler('No users found', 404, res);

  return SuccessHandler(users, 200, res, 'Users fetched successfully!');
};

const getUserById = async (req, res) => {
  const id = req?.params?.id;
  if (!id) return ErrorHandler('User ID is required', 400, res);

  const user = await User.findById(id).populate('voterStationId', 'stationName location');
  if (!user) return ErrorHandler('User not found', 404, res);

  return SuccessHandler(user, 200, res, 'User fetched successfully!');
};

const updateUser = async (req, res) => {
  const id = req?.params?.id;
  const { firstName, lastName, age, dateOfBirth, cnicNumber, address, gender } = req.body;

  const user = await User.findById(id);
  if (!user) return ErrorHandler('User not found', 404, res);

  if (user.role.length > 1)
    return ErrorHandler('Cannot update user because of many role', 400, res);

  // Prevent duplicate CNIC if updating
  if (cnicNumber) {
    const duplicateUser = await User.findOne({ cnicNumber });
    if (duplicateUser) return ErrorHandler('CNIC already in use by another user', 400, res);
  }
  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (age) user.age = age;
  if (dateOfBirth) user.dateOfBirth = dateOfBirth;
  if (cnicNumber) user.cnicNumber = cnicNumber;
  if (address) user.address = address;
  if (gender) user.gender = gender;
  const updatedUser = await user.save();

  return SuccessHandler(updatedUser, 200, res, 'User updated successfully!');
};

const deleteUser = async (req, res) => {
  const id = req?.params?.id;
  if (!id) return ErrorHandler('User ID is required', 400, res);

  const user = await User.findByIdAndDelete(id);
  if (!user) return ErrorHandler('User not found', 404, res);

  return SuccessHandler(null, 200, res, 'User deleted successfully!');
};

export default {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
};
