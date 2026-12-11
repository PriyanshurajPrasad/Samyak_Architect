import readline from 'readline';
import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { ensureInitialAdmin } from '../src/services/adminBootstrap.service.js';

dotenv.config();

const promptInput = (question, { hidden = false } = {}) => {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    if (hidden) {
      rl.stdoutMuted = true;
      rl._writeToOutput = function _writeToOutput(stringToWrite) {
        if (rl.stdoutMuted && !stringToWrite.includes(question)) {
          rl.output.write('*');
        } else {
          rl.output.write(stringToWrite);
        }
      };
    }

    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
};

const run = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI must be set in your environment or .env file.');
    }

    await connectDB(process.env.MONGODB_URI);

    const name = process.env.ADMIN_NAME || (await promptInput('Admin Name: '));
    const email = (process.env.ADMIN_EMAIL || (await promptInput('Admin Email: '))).toLowerCase();
    const password =
      process.env.ADMIN_PASSWORD ||
      (await promptInput('Admin Password (min 8 chars): ', { hidden: true }));
    const role = process.env.ADMIN_ROLE || 'admin';

    if (!name || !email || !password) {
      throw new Error('Name, email, and password are required to initialize an administrator.');
    }

    const result = await ensureInitialAdmin({ name, email, password, role });
    if (result.created) {
      console.info(`[SEED] Initial administrator created successfully: ${result.email} (role: ${result.role})`);
    } else {
      console.info(`[SEED] Administrator with email ${result.email} already exists (id: ${result.adminId}). No changes made.`);
    }

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('[SEED ERROR]', error.message);
    await disconnectDB();
    process.exit(1);
  }
};

run();
