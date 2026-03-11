import cron from 'node-cron';
import Election from '../models/ElectionModel.js';

const startElectionCron = () => {
  // Runs every minute
  console.log('Election cron started');

  cron.schedule('*/5 * * * *', async () => {
    try {
      console.log('Election cron calling...');
      let result = await Election.updateMany(
        {
          status: 'running',
          endDate: { $lte: new Date() }
        },
        { status: 'completed' }
      );

      result = await Election.updateMany(
        {
          status: 'paused',
          endDate: { $lte: new Date() }
        },
        { status: 'suspended' }
      );

      if (result.modifiedCount > 0) {
        console.log(`Election auto-completed: ${result.modifiedCount}`);
      }
    } catch (error) {
      console.error('Election cron error:', error);
    }
  });
};

export default startElectionCron;
