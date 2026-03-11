import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import env from '../../config/env.js';
import { ApiError } from '../base/errors.js';
import Permission from '../../models/integrations/marketing-shore/permission.model.js';
import Role from '../../models/integrations/marketing-shore/role.model.js';
import Admin from '../../models/integrations/marketing-shore/admin.model.js';
import Employee from '../../models/integrations/marketing-shore/employee.model.js';
import { DEVELOPER, SYSTEM_USER } from '../constants/users.js';

class AuthToolkit {
  constructor(model, userType) {
    this.Model = model;
    this.userData = null;
    this.userType = userType; // @description #1
    this.requiredFields = []; // @description #2
  }
  static JWT_SECRET = env('JWT_SECRET');

  setUserData(userData) {
    this.userData = userData;
  }

  // Helpers
  async userExists() {
    return await this.Model.exists({ username: this.userData.username });
  }
  async findUser(password = false) {
    return await this.Model.findOne({ username: this.userData.username }).select(
      `${password ? '+password' : ''}`
    );
  }

  // Validations
  validateFields() {
    this.requiredFields.forEach((field) => {
      if (!this.userData[field]) {
        throw new ApiError(`Missing required field: ${field}`, 400);
      }
    });
  }

  // Api methods
  async register(userDetails) {
    this.requiredFields = ['username', 'password'];
    this.setUserData(userDetails);
    this.validateFields();

    if (await this.userExists()) {
      throw new ApiError(`@${this.userData.username} already taken!`, 400);
    }

    return await new this.Model(this.userData).save();
  }
  async login(credentials) {
    this.requiredFields = ['username', 'password'];
    this.setUserData(credentials);
    this.validateFields();

    const user = await this.findUser(true);
    if (!user) throw new ApiError(`${this.userData.username} not found!`, 404);

    const isMatch = await user.comparePassword(this.userData.password, user.password);
    if (!isMatch) throw new ApiError('Invalid credentials!', 400);

    return user.getJWTToken();
  }

  async changePassword(user, oldPassword, newPassword) {
    this.requiredFields = ['username'];
    this.setUserData(user);
    this.validateFields();

    if (!oldPassword || !newPassword)
      throw new ApiError('Old and new passwords are required!', 400);

    if (oldPassword === newPassword)
      throw new ApiError('Old and new passwords cannot be the same!', 400);

    if (newPassword.length < 6)
      throw new ApiError('New password must be at least 6 characters long!', 400);

    const isMatch = await AuthToolkit.decryptPassword(oldPassword, user.password);

    if (!isMatch) throw new ApiError('Old password is incorrect!', 400);

    user.password = newPassword;

    await user.save();
    return user;
  }

  async listUsers(query = {}) {
    return await this.Model.find(query);
  }

  // JWT token & auth methods
  static async encryptPassword(password, salt = 10) {
    return await bcrypt.hash(password, salt);
  }
  static async decryptPassword(enteredPassword, hashedPassword) {
    return await bcrypt.compare(enteredPassword, hashedPassword);
  }
  static getAuthToken(credentials, expiry = '5h') {
    return jwt.sign(credentials, AuthToolkit.JWT_SECRET, { expiresIn: expiry });
  }
  static getAuthTokenWithCustomSecret(credentials, customSecret, expiry = '5h') {
    return jwt.sign(credentials, AuthToolkit.JWT_SECRET + customSecret, {
      expiresIn: expiry
    });
  }
  static verifyToken(token, customSecret = null) {
    try {
      const secretKey = customSecret
        ? AuthToolkit.JWT_SECRET + customSecret
        : AuthToolkit.JWT_SECRET;
      return jwt.verify(token, secretKey);
    } catch (error) {
      throw new ApiError('Invalid Token', 401);
    }
  }
  static verifyBasicAuth(tokenHeader) {
    if (!tokenHeader) throw new ApiError('Authorization header required', 401);

    const base64Credentials = tokenHeader.split(' ')[1];
    const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
    const [username, password] = credentials.split(':');

    if (username === env('DEV_USER') && password === env('DEV_PASSWORD')) {
      return true;
    }
    return false;
  }
  static verifyAndDecodeToken(tokenHeader) {
    if (!tokenHeader || !tokenHeader.startsWith('Bearer ')) {
      throw new ApiError('Unauthorized: Invalid token format', 401);
    }
    return AuthToolkit.verifyToken(tokenHeader.split(' ')[1]);
  }

  // Authorize
  async createPermissions(data) {
    this.requiredFields = ['userRole', 'permissions'];
    this.setUserData(data);
    this.validateFields();

    if (!AuthToolkit.hasPermission(this.userData.userRole, 'write:permissions')) {
      throw new ApiError('Forbidden - You are not allowed to create permissions', 403);
    }

    if (Array.isArray(this.userData.permissions)) {
      return await Permission.insertMany(this.userData.permissions);
    }

    return await Permission.create(this.userData.permissions);
  }
  async createRoles(data) {
    this.requiredFields = ['userRole', 'roles'];
    this.setUserData(data);
    this.validateFields();

    if (!AuthToolkit.hasPermission(this.userData.userRole, 'write:roles')) {
      throw new ApiError('Forbidden - You are not allowed to create roles!', 403);
    }

    if (Array.isArray(this.userData.roles)) {
      return await Role.insertMany(this.userData.roles);
    }

    return await Role.create(this.userData.roles);
  }
  static hasPermission(role, permission) {
    if (!role || !permission) {
      console.log('User Role:', role);
      throw new ApiError('User role and permission to check is required!', 400);
    }
    return role.permissions.some((perm) => perm.name == '*' || perm.name == permission);
  }
}

// Method to get user in auth.middleware.
export const getUser = async (userType, userId = null) => {
  let UserModel;
  switch (userType) {
    case 'developer':
      return DEVELOPER;
    case 'system':
      return SYSTEM_USER;
    case 'admin':
      UserModel = Admin;
      break;
    case 'employee':
      UserModel = Employee;
      break;
    default:
      throw new ApiError('Invalid user type', 400);
  }

  // Get user from db.
  if (!userId) {
    throw new ApiError('User id not found', 404);
  }
  const user = await UserModel.findById(userId)
    .populate({
      path: 'role',
      populate: {
        path: 'permissions'
      }
    })
    .select('-password');
  user.userType = userType;

  return user;
};

export default AuthToolkit;

/* ======== Description ========

1. User Type:
It is use to specify in any action or making custom messages of response identifying the user.

2. Required fields:
These required fields are not for database entry or record creation / updation.
These are for specific api action just like we used to do in controller like.. (!username || !password) ErrorHandler("fields are req", 400)



*/
