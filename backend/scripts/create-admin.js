const fs = require('fs');
const path = require('path');
const readline = require('readline');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

const backendEnv = path.resolve(__dirname, '../.env');
const rootEnv = path.resolve(__dirname, '../../.env');
if (fs.existsSync(backendEnv)) {
  dotenv.config({ path: backendEnv });
} else if (fs.existsSync(rootEnv)) {
  dotenv.config({ path: rootEnv });
} else {
  dotenv.config();
}

const { pool } = require('../src/config/db');
const { isValidEmail } = require('../src/utils/validators');

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function run() {
  const args = process.argv.slice(2);
  let name = '';
  let email = '';
  let password = '';

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--name' && args[i + 1]) name = args[i + 1];
    if (args[i] === '--email' && args[i + 1]) email = args[i + 1];
    if (args[i] === '--password' && args[i + 1]) password = args[i + 1];
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    if (!name) name = (await ask(rl, 'Admin Full Name: ')).trim();
    if (!email) email = (await ask(rl, 'Admin Email: ')).trim().toLowerCase();
    if (!password) password = (await ask(rl, 'Admin Password (min 8 chars): ')).trim();

    if (!name) {
      throw new Error('Admin name is required.');
    }
    if (!isValidEmail(email)) {
      throw new Error('A valid email address is required.');
    }
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [existing] = await pool.execute('SELECT id FROM admins WHERE email = ? LIMIT 1', [
      email,
    ]);

    if (existing.length > 0) {
      await pool.execute('UPDATE admins SET name = ?, password_hash = ? WHERE id = ?', [
        name,
        passwordHash,
        existing[0].id,
      ]);
      console.log(`Updated existing admin account for ${email}.`);
    } else {
      await pool.execute(
        'INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)',
        [name, email, passwordHash]
      );
      console.log(`Created new admin account for ${email}.`);
    }
  } catch (err) {
    console.error('Error creating admin:', err.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await pool.end();
  }
}

run();
