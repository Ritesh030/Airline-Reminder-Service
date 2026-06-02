const cron = require('node-cron');
const emailService = require('../services/email-service');
const sender = require('../config/emailConfig');

const setupJobs = () => {
    cron.schedule('*/5 * * * *', async () => {
        console.log('Running email dispatch job...');
        try {
            const response = await emailService.fetchPendingEmails();

            if (!response || response.length === 0) {
                console.log('No pending emails to send');
                return;
            }

            console.log(`Found ${response.length} pending emails`);

            response.forEach((email) => {
                // Check if notification time has arrived
                const now = new Date();
                const notificationTime = new Date(email.notificationTime);

                if (notificationTime <= now) {
                    console.log(`Sending email to ${email.recepientEmail} (ID: ${email.id})`);
                    sender.sendMail({
                        to: email.recepientEmail,
                        subject: email.subject,
                        text: email.content
                    }, async (err, data) => {
                        if (err) {
                            console.log('Error sending email:', err);
                            await emailService.updateTicket(email.id, { status: "FAILED" });
                        } else {
                            console.log('Email sent successfully:', data);
                            await emailService.updateTicket(email.id, { status: "SUCCESS" });
                        }
                    });
                } else {
                    const waitTime = Math.round((notificationTime - now) / 1000);
                    console.log(`Email (ID: ${email.id}) scheduled for ${notificationTime.toLocaleString()} (in ${waitTime} seconds)`);
                }
            });
        } catch (error) {
            console.log('Error in email dispatch job:', error);
        }
    });
}

module.exports = setupJobs;