import http from 'http';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { initSocket } from './sockets/socketHandler.js';
import Event from './models/Event.js';
import { provisionAdminFromEnv, seedDatabase } from './utils/seedData.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    const { isInMemory } = await connectDB();

    await provisionAdminFromEnv();

    // If running with in-memory dev DB and empty, automatically populate realistic demo events
    if (isInMemory && process.env.NODE_ENV !== 'production') {
      const eventCount = await Event.countDocuments();
      if (eventCount === 0) {
        await seedDatabase({ silent: false, reset: false });
      }
    }

    const app = createApp();
    const httpServer = http.createServer(app);
    initSocket(httpServer, process.env.CLIENT_URL);

    httpServer.listen(PORT, () => {
      console.log(`Skillora AI backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start Skillora AI backend:', error.message);
    process.exit(1);
  }
}

startServer();
