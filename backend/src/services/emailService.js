import logger from '../utils/logger.js';

const EmailService = {
    async sendInvitationEmail(email, link) {
        // In a real application, this would use Nodemailer or an API like SendGrid/AWS SES
        // For now, we mock it by logging to the console

        const emailContent = `
        =================================================================
        📧 MOCK EMAIL SERVICE
        =================================================================
        To: ${email}
        Subject: Invitation to PM-AJAY Portal
        
        Hello,
        
        You have been invited to join the PM-AJAY Portal as a District Admin.
        Please click the link below to accept the invitation and set your password:
        
        ${link}
        
        If you did not expect this invitation, please ignore this email.
        =================================================================
        `;

        logger.info(emailContent);
        console.log(emailContent); // Ensure it shows up in standard output

        return true;
    },

    async sendCredentialsEmail(email, password) {
        const emailContent = `
        =================================================================
        🔐 NEW ACCOUNT CREDENTIALS
        =================================================================
        To: ${email}
        Subject: Your District Admin Account Details
        
        Hello,
        
        Your account has been created for the PM-AJAY Portal.
        Here are your login credentials:
        
        Email:    ${email}
        Password: ${password}
        
        Please login at: http://localhost:5173/login
        =================================================================
        `;

        logger.info(emailContent);
        console.log(emailContent);

        return true;
    }
};

export default EmailService;
