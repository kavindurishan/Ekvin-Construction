import app, { connectDB } from './app.js';

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    console.log('✅ Connected to MongoDB Atlas (ekvin_construction)');
    app.listen(PORT, () => {
      console.log(`🚀 Ekvin API Server running at http://127.0.0.1:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start Ekvin API:', err.message);
    process.exit(1);
  }
}

start();
