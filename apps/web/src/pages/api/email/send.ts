import { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';

interface EmailRequest {
  to: string;
  subject: string;
  html: string;
  paymentDetails?: {
    provider: string;
    amount: number;
    asset: string;
    savingsAmount: number;
    txId: string;
  };
}

interface EmailResponse {
  success: boolean;
  messageId?: string;
}

interface ErrorResponse {
  error: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<EmailResponse | ErrorResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { to, subject, html, paymentDetails }: EmailRequest = req.body;

  if (!to || !subject) {
    return res.status(400).json({ error: 'Email recipient and subject are required' });
  }

  // Check if SMTP configuration is available
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom = process.env.SMTP_FROM;

  if (!smtpHost || !smtpUser || !smtpPass || !smtpFrom) {
    // Mock email sending if SMTP not configured
    console.log('SMTP not configured, simulating email send:', {
      to,
      subject,
      paymentDetails
    });

    return res.status(200).json({
      success: true,
      messageId: 'mock-' + Math.random().toString(36).substring(7)
    });
  }

  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    // Generate email content
    let emailHtml = html;

    if (paymentDetails) {
      emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Payment Confirmation - Loopay</h2>

          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #374151;">Payment Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Provider:</td>
                <td style="padding: 8px 0;">${paymentDetails.provider}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Amount Paid:</td>
                <td style="padding: 8px 0;">${paymentDetails.amount} ${paymentDetails.asset}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Savings Amount:</td>
                <td style="padding: 8px 0; color: #059669;">${paymentDetails.savingsAmount} ${paymentDetails.asset}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold;">Transaction ID:</td>
                <td style="padding: 8px 0; font-family: monospace; font-size: 12px;">${paymentDetails.txId}</td>
              </tr>
            </table>
          </div>

          <div style="background-color: #ecfdf5; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981;">
            <p style="margin: 0; color: #065f46;">
              <strong>Great job!</strong> You've automatically saved ${paymentDetails.savingsAmount} ${paymentDetails.asset} with this payment.
            </p>
          </div>

          <p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
            This email was sent from your Loopay account running on Algorand LocalNet.
          </p>
        </div>
      `;
    }

    // Send email
    const info = await transporter.sendMail({
      from: smtpFrom,
      to,
      subject,
      html: emailHtml,
    });

    console.log('Email sent successfully:', info.messageId);

    return res.status(200).json({
      success: true,
      messageId: info.messageId
    });

  } catch (error) {
    console.error('Error sending email:', error);
    return res.status(500).json({
      error: 'Failed to send email'
    });
  }
}