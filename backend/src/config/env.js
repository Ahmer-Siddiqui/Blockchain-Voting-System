import defaultEnvs from '../utils/constants/default-envs.js';

const env = (key, tryDefault = true) => {
  let _env;
  // Check from env file first
  _env = process.env[key];
  if (_env) return _env;

  // Check from default configurations
  if (tryDefault) {
    _env = defaultEnvs[key];
    if (_env != null && _env !== '') {
      console.warn('env', `"${key}" not provided..using default (local-only recommended).`);
      return _env;
    }
  }

  // Print error.
  console.error('env', `"${key}" not provided, no default provided.`);
};

export default env;
