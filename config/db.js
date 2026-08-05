const dns = require('dns');
const mongoose = require('mongoose');
const colors = require('colors');

// Windows/ISP DNS often refuses MongoDB Atlas SRV lookups (querySrv ECONNREFUSED).
dns.setServers(['8.8.8.8', '1.1.1.1']);

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const connectDB = async () => {
    let lastError;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            const conn = await mongoose.connect(process.env.MONGO_URI, {
                serverSelectionTimeoutMS: 20000,
                socketTimeoutMS: 45000,
                family: 4
            });

            console.log(`MongoDB Connected: ${conn.connection.host}`.cyan.underline);
            return conn;
        } catch (error) {
            lastError = error;
            console.error(
                `MongoDB connect attempt ${attempt}/${MAX_RETRIES} failed: ${error.message}`.red
            );

            try {
                await mongoose.disconnect();
            } catch (_) {
                // ignore
            }

            if (attempt < MAX_RETRIES) {
                console.log(`Retrying in ${RETRY_DELAY_MS / 1000}s...`.yellow);
                await sleep(RETRY_DELAY_MS);
            }
        }
    }

    console.error(`Error: ${lastError?.message || 'MongoDB connection failed'}`.red.bold);
    process.exit(1);
};

module.exports = connectDB;
