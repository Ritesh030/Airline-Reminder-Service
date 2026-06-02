const express = require('express');
const bodyParser = require('body-parser');

const { PORT, SYNC_DB } = require('./config/serverConfig');

const TicketController = require('./controllers/ticket-controller');
const EmailService = require('./services/email-service');
const db = require('./models/index');

const jobs = require('./utils/job');
const { subscribeMessage, createChannel } = require('./utils/messageQueue');
const { REMINDER_BINDING_KEY } = require('./config/serverConfig');

const setupAndStartServer = async () => {
    const app = express();
    app.use(bodyParser.json());
    app.use(bodyParser.urlencoded({ extended: true }));

    // Sync database if enabled
    if (SYNC_DB) {
        await db.sequelize.sync({ alter: true });
        console.log('Database synced');
    }

    app.post('/api/v1/tickets', TicketController.create);

    try {
        const channel = await createChannel();
        subscribeMessage(channel, EmailService.subscribeEvents, REMINDER_BINDING_KEY);
        console.log('Connected to RabbitMQ and subscribed to reminder events');
    } catch (error) {
        console.log('RabbitMQ connection failed. Server will start without broker subscription.');
        console.log(error.message);
    }

    jobs();

    app.listen(PORT, () => {
        console.log(`Server started at port ${PORT}`);
    });
}

setupAndStartServer();
