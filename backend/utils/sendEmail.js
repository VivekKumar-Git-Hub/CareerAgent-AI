const nodemailer = require('nodemailer');

/**
 * sendEmail
 * Helper utility to send transactional email notifications.
 * If EMAIL_USER and EMAIL_PASS environment variables are not configured,
 * it runs in sandboxed/development mode, printing the message directly
 * to the terminal console to avoid runtime SMTP errors.
 * 
 * @param {Object} options - Email parameters
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject line
 * @param {string} options.text - Plain text email content
 * @param {string} [options.html] - Optional HTML formatted email content
 * @returns {Promise<{success: boolean, messageId?: string, error?: string}>}
 */
const sendEmail = async ({ to, subject, text, html }) => {
  const isEmailConfigured = 
    process.env.EMAIL_USER && 
    process.env.EMAIL_PASS && 
    process.env.EMAIL_USER !== 'your_email@gmail.com' &&
    process.env.EMAIL_USER !== '';

  if (!isEmailConfigured) {
    console.log('\n✉️  ================= OUTGOING EMAIL (DEVELOPMENT MODE) =================');
    console.log(`📅 Timestamp : ${new Date().toLocaleString()}`);
    console.log(`✉️  Recipient : ${to}`);
    console.log(`🏷️  Subject   : ${subject}`);
    console.log(`📝 Text Body : \n${text}`);
    if (html) {
      console.log(`🌐 HTML Body : Active [Includes stylized visual template]`);
    }
    console.log('✉️  ====================================================================\n');
    
    return { 
      success: true, 
      message: 'Email processed in Sandbox Mode (logged to server console).' 
    };
  }

  try {
    // Create standard transporter using SMTP settings
    const transporter = nodemailer.createTransport({
      service: 'gmail', // Standard fallback, can be configured in .env for custom SMTP
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: `"ImpactJobs AI" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html: html || text.replace(/\n/g, '<br>') // Fallback HTML conversion
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Transactional Email Sent successfully: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Nodemailer Error: Failed to transmit email:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = sendEmail;
