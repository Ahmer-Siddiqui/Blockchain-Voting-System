// import bcrypt from "bcrypt";
import mongoose from 'mongoose';

// Utils
import ErrorHandler from '../../utils/apiHandlers/ErrorHandler.js';
import SuccessHandler from '../../utils/apiHandlers/SuccessHandler.js';
// Work Verified
// Contants
import adminTemplate from '../../constant/initials/admin.js';
import userTemplate from '../../constant/initials/user.js';

// Modals
import Admin from '../../models/AdminModel.js';
import User from '../../models/UserModel.js';

const init = async (req, res) => {
  try {
    // Check if already initialize
    const checkAdmin = await Admin.findOne({ email: 'admin@gmail.com' });
    if (checkAdmin) return ErrorHandler('App already initialzed!', 400, res);

    // Initialize admin
    const admin = await Admin.create(adminTemplate);
    if (!admin) return ErrorHandler('Failed to initialize admin!', 500, res);

    // Initialize user
    const user = await User.create(userTemplate);
    if (!user) return ErrorHandler('Failed to initialize user!', 500, res);

    return SuccessHandler(null, 200, res, 'Initialized successfully!');
  } catch (error) {
    console.log('Error:', error);
    return ErrorHandler('Internal server error', 500, res);
  }
};

const clearDb = async (req, res) => {
  try {
    const collections = await mongoose.connection.db.listCollections().toArray();
    const collectionNames = collections.map((c) => c.name);

    if (collectionNames.length === 0) {
      return ErrorHandler('No collections found: Database already cleared', 400, res);
    }

    await Promise.all(collectionNames.map((name) => mongoose.connection.db.dropCollection(name)));

    return SuccessHandler(null, 200, res, 'All databases deleted successfully!');
  } catch (error) {
    console.log('Error:', error);
    return ErrorHandler('Internal server error', 500, res);
  }
};

export default {
  init,
  clearDb
};
