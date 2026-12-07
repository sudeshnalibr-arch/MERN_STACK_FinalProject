const { sendMail } = require("../config/mail");
const logger = require("../logger/logger");

/**
 * Send a general email.
 */
const sendEmail = async ({ to, subject, html, text, attachments = [] }) => {
  try {
    if (!to || !subject || (!html && !text)) {
      throw new Error("Recipient, subject and email content are required");
    }

    const info = await sendMail({
      to,
      subject,
      html,
      text,
      attachments,
    });

    logger.info("Email sent successfully", {
      recipient: to,
      messageId: info.messageId,
    });

    return info;
  } catch (error) {
    logger.error("Email sending failed", {
      recipient: to,
      error: error.message,
    });

    throw error;
  }
};

/**
 * Send an account verification email.
 */
const sendVerificationEmail = async (user, verificationLink) => {
  const html = `
    <h2>Welcome to AI Interview Platform!</h2>
    <p>Hello ${user.name},</p>
    <p>Please verify your email address by clicking the link below:</p>
    <a href="${verificationLink}">Verify Email</a>
    <p>If you did not create this account, please ignore this email.</p>
  `;

  return sendEmail({
    to: user.email,
    subject: "Verify Your Email Address",
    html,
  });
};

/**
 * Send a password reset email.
 */
const sendPasswordResetEmail = async (user, resetLink) => {
  const html = `
    <h2>Password Reset Request</h2>
    <p>Hello ${user.name},</p>
    <p>Click below to reset your password:</p>
    <a href="${resetLink}">Reset Password</a>
    <p>If you did not request this, please ignore this email.</p>
  `;

  return sendEmail({
    to: user.email,
    subject: "Reset Your Password",
    html,
  });
};

/**
 * Send an interview invitation.
 */
const sendInterviewInvitation = async (user, interviewDetails) => {
  const html = `
    <h2>Interview Invitation</h2>
    <p>Hello ${user.name},</p>
    <p>You have been invited for an interview.</p>
    <p><strong>Interview Date:</strong> ${interviewDetails.date}</p>
    <p><strong>Interview Time:</strong> ${interviewDetails.time}</p>
    <p><strong>Interview Type:</strong> ${interviewDetails.type}</p>
    <p>Please log in to your account for more details.</p>
  `;

  return sendEmail({
    to: user.email,
    subject: "You Have an Interview Invitation",
    html,
  });
};

/**
 * Send a six-digit email verification OTP.
 */
const sendVerificationOtpEmail = async (user, otp) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto;">
      <h2>Verify your TalentAI email address</h2>
      <p>Hello ${String(user.name).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char])},</p>
      <p>Use the following OTP to verify your email address:</p>
      <h1 style="letter-spacing: 8px;">${otp}</h1>
      <p>This OTP expires in 10 minutes.</p>
      <p>If you did not create this account, please ignore this email.</p>
    </div>
  `;

  return sendEmail({
    to: user.email,
    subject: "Your TalentAI Email Verification Code",
    html,
    text: `Your TalentAI verification code is ${otp}. It expires in 10 minutes.`,
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendInterviewInvitation,
   sendVerificationOtpEmail,
};