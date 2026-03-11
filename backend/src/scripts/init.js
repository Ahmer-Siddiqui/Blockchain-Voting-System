import app from '../app.js';
import connectDB from '../config/db/index.js';
import env from '../config/env.js';
import { userInitialize } from '../utils/helperFunctions.js';
import adminData from '../constant/initials/admin.js';
import userData from '../constant/initials/user.js';
import startElectionCron from '../cron/electionCron.js';

const PORT = env('PORT');
const MODE = env('NODE_ENV');

const initializeApp = () => {
  try {
    userInitialize({ adminData, userData });
    startElectionCron();
    connectDB()
      .then(() => {
        if (MODE === 'prod') {
          app.listen();
        } else {
          // Listen on 0.0.0.0 for both stage and dev to allow network access
          app.listen(PORT, '0.0.0.0', () => {
            console.log('⚙️ init', `Server is running at port: ${PORT}, Mode: "${MODE}"`);
          });
        }
      })
      .catch((err) => {
        console.log('MONGO db connection failed !!! ', err);
      });
  } catch (error) {
    console.error('init', 'Initialization failed', error);
  }
};

export default initializeApp;
