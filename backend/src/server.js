const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load .env from backend/.env first, falling back to project root .env
const backendEnv = path.resolve(__dirname, '../.env');
const rootEnv = path.resolve(__dirname, '../../.env');
if (fs.existsSync(backendEnv)) {
  dotenv.config({ path: backendEnv });
} else if (fs.existsSync(rootEnv)) {
  dotenv.config({ path: rootEnv });
} else {
  dotenv.config();
}

const app = require('./app');
const { testConnection } = require('./config/db');
const { getUploadDir } = require('./middleware/upload');

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    getUploadDir();
    await testConnection();
    console.log('MySQL connection verified.');

    app.listen(PORT, () => {
      console.log(`Healthcare Job Board API running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
