const sender = require('../config/emailConfig');
const TicketRepository = require('../repository/ticket-repository');
const { buildAppError } = require('../utils/errorHandler');

const repo = new TicketRepository();

const sendBasicEmail = async (mailFrom, mailTo, mailSubject, mailBody) => {
    try {
        const response = await sender.sendMail({
            from: mailFrom,
            to: mailTo,
            subject: mailSubject,
            text: mailBody
        });
        return response;
    } catch (error) {
        throw buildAppError(error, { serviceName: 'EmailService', controllerName: 'sendBasicEmail' });
    }
}

const fetchPendingEmails = async (timestamp) => {
    try {
        const response = await repo.get({ status: "PENDING" });
        return response;
    } catch (error) {
        throw buildAppError(error, { serviceName: 'EmailService', controllerName: 'fetchPendingEmails' });
    }
}

const updateTicket = async (ticketId, data) => {
    try {
        const response = await repo.update(ticketId, data);
        return response;
    } catch (error) {
        throw buildAppError(error, { serviceName: 'EmailService', controllerName: 'updateTicket' });
    }
}

const createNotification = async (data) => {
    try {
        const response = await repo.create(data);
        return response;
    } catch (error) {
        throw buildAppError(error, { serviceName: 'EmailService', controllerName: 'createNotification' });
    }
}

const createImmediateNotification = async (data) => {
    try {
        const { recepientEmail, subject, userId, bookingId, flightNumber, departureTime, totalPrice, totalSeats, bookingTime } = data;

        const emailContent = `
Dear Valued Customer,

Your flight booking has been confirmed!

Booking Details:
- Booking ID: ${bookingId}
- Flight Number: ${flightNumber}
- Departure Time: ${new Date(departureTime).toLocaleString()}
- Number of Seats: ${totalSeats}
- Total Price: ${totalPrice}
- Booking Time: ${new Date(bookingTime).toLocaleString()}

Please arrive at the airport at least 2 hours before departure.

Thank you for booking with us!

Best Regards,
Airline Management System
        `;

        // Send email immediately (non-blocking)
        sender.sendMail({
            to: recepientEmail,
            subject: subject,
            text: emailContent
        }, async (err, data) => {
            if (err) {
                console.error('[EMAIL_ERROR]', err.message);
                // Store as FAILED in database
                try {
                    const notificationData = {
                        subject: subject,
                        content: emailContent,
                        recepientEmail: recepientEmail,
                        status: 'FAILED',
                        notificationTime: new Date()
                    };
                    await repo.create(notificationData);
                    console.log('[SUCCESS] Failed email stored in database');
                } catch (dbError) {
                    const appError = buildAppError(dbError, { serviceName: 'EmailService', controllerName: 'createImmediateNotification' });
                    console.error('[DB_ERROR]', appError.message);
                }
            } else {
                console.log('[SUCCESS] Immediate booking confirmation email sent');
                // Store as SUCCESS in database
                try {
                    const notificationData = {
                        subject: subject,
                        content: emailContent,
                        recepientEmail: recepientEmail,
                        status: 'SUCCESS',
                        notificationTime: new Date()
                    };
                    await repo.create(notificationData);
                    console.log('[SUCCESS] Successful email stored in database');
                } catch (dbError) {
                    const appError = buildAppError(dbError, { serviceName: 'EmailService', controllerName: 'createImmediateNotification' });
                    console.error('[DB_ERROR]', appError.message);
                }
            }
        });
        return { message: 'Booking confirmation email queued for delivery' };
    } catch (error) {
        throw buildAppError(error, { serviceName: 'EmailService', controllerName: 'createImmediateNotification' });
    }
}

const createScheduledReminder = async (data) => {
    try {
        const { recepientEmail, subject, userId, bookingId, flightNumber, departureTime, arrivalTime, totalSeats } = data;

        // Calculate notification time: 2 hours before departure
        const departure = new Date(departureTime);
        const notificationTime = new Date(departure.getTime() - (2 * 60 * 60 * 1000)); // 2 hours in milliseconds

        const emailContent = `
Dear Valued Customer,

Reminder: Your flight is departing in 2 hours!

Flight Details:
- Flight Number: ${flightNumber}
- Departure Time: ${departure.toLocaleString()}
- Arrival Time: ${new Date(arrivalTime).toLocaleString()}
- Number of Seats: ${totalSeats}

Please proceed to the airport immediately and check in with your booking ID.

Safe travels!

Best Regards,
Airline Management System
        `;

        const notificationData = {
            subject: subject,
            content: emailContent,
            recepientEmail: recepientEmail,
            status: 'PENDING',
            notificationTime: notificationTime
        };

        const response = await repo.create(notificationData);
        console.log('[SUCCESS] Scheduled reminder created:', response.id, 'to be sent at', notificationTime);
        return response;
    } catch (error) {
        throw buildAppError(error, { serviceName: 'EmailService', controllerName: 'createScheduledReminder' });
    }
}

const subscribeEvents = async (payload) => {
    let service = payload.service;
    let data = payload.data;
    switch (service) {
        case 'CREATE_TICKET':
            await createNotification(data);
            break;
        case 'SEND_BASIC_MAIL':
            await sendBasicEmail(data);
            break;
        case 'SEND_IMMEDIATE_BOOKING_CONFIRMATION':
            await createImmediateNotification(data);
            break;
        case 'CREATE_SCHEDULED_REMINDER':
            await createScheduledReminder(data);
            break;
        default:
            console.log('No valid event received:', service);
            break;
    }
}

module.exports = {
    sendBasicEmail,
    fetchPendingEmails,
    createNotification,
    updateTicket,
    subscribeEvents,
    createImmediateNotification,
    createScheduledReminder
}