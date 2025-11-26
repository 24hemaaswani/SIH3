import logger from '../utils/logger.js';

const MailService = {
    async sendWelcomeEmail(email, name) {
        // Placeholder for email sending logic
        logger.info(`Sending welcome email to ${name} <${email}>`);
        return true;
    }
};

export default MailService;
