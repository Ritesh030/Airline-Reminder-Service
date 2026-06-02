const path = require('path');
const dotenv = require('dotenv');

// Prefer `src/.env` for this project layout, but still allow a root `.env`.
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

module.exports = {
    PORT: process.env.PORT,
    SYNC_DB: process.env.SYNC_DB === 'true',
    EMAIL_ID: process.env.EMAIL_ID,
    EMAIL_PASS: process.env.EMAIL_PASS,
    MESSAGE_BROKER_URL: process.env.MESSAGE_BROKER_URL,
    EXCHANGE_NAME: process.env.EXCHANGE_NAME,
    REMINDER_BINDING_KEY: process.env.REMINDER_BINDING_KEY
};