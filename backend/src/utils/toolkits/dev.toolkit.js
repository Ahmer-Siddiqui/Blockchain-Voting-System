import AdminService from '../services/admin.service.js';
import { ApiError } from '../base/errors.js';
import Role from '../../models/integrations/marketing-shore/role.model.js';
import Permission from '../../models/integrations/marketing-shore/permission.model.js';
import Admin from '../../models/integrations/marketing-shore/admin.model.js';
import AuthToolkit from './auth.toolkit.js';
import logger from '../helpers/api/logger.js';

class AppToolkit {
  constructor() {
    this.admin = new AdminService();
  }

  async alreadyInitialized() {
    if (await Admin.findOne({ superAdmin: true })) {
      logger.info('init', 'App is already initialized!', 400);
      return true;
    }
  }

  async createSuperAdmin(registrationDetails) {
    await this.admin.createSuperAdmin(registrationDetails);
  }

  async createNecessaryPermissions(permissions) {
    return await Permission.insertMany(permissions);
  }

  async createInitialRoles(initialRoles) {
    const rolesToCreate = [];
    for (let role of initialRoles) {
      let permissions = await Permission.find({ name: { $in: role?.permissionNames } }, { _id: 1 });
      permissions = permissions.map((p) => p._id);

      rolesToCreate.push({
        name: role.name,
        description: role.description,
        permissions: permissions
      });
    }
    return await Role.create(rolesToCreate);
  }

  async init(prop) {
    logger.info('init', 'Initializing app...');
    const { user, init } = prop;
    try {
      if (!AuthToolkit.hasPermission(user?.role, 'write:init')) {
        // @description #1
        throw new ApiError('Forbidden - You are not allowed to initialize app!', 403);
      }

      if (await this.alreadyInitialized()) {
        return;
      }
      await this.createNecessaryPermissions(init.permissions);
      await this.createInitialRoles(init.roles);
      await this.createSuperAdmin(init.admin);

      logger.success('init', 'App initialized successfully!');
    } catch (error) {
      if (user.role.name == 'system-user') {
        logger.error('init', error?.message ?? 'Something went wront in seeding data.');
        return;
      }

      throw error;
    }
  }
}

export default AppToolkit;

/* ============ Descriptions ============
1. No such permission "write:init" exists, but this API will work as developer has all permissions i.e., '*'
*/
