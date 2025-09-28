import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '../.env' });

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function sendMail(options: EmailOptions): Promise<EmailResult> {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom = process.env.SMTP_FROM;
  const smtpPort = parseInt(process.env.SMTP_PORT || '587');

  if (!smtpHost || !smtpUser || !smtpPass || !smtpFrom) {
    console.warn('SMTP not configured, simulating email send');
    console.log('Email details:', {
      to: options.to,
      subject: options.subject,
      from: options.from || smtpFrom
    });
    return {
      success: true,
      messageId: 'mock-' + Math.random().toString(36).substring(7)
    };
  }

  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465, // true for 465, false for other ports
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    // Send email
    const info = await transporter.sendMail({
      from: options.from || smtpFrom,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    console.log('Email sent successfully:', info.messageId);

    return {
      success: true,
      messageId: info.messageId
    };

  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export async function sendPaymentNotification(
  to: string,
  paymentDetails: {
    provider: string;
    amount: number;
    asset: string;
    savingsAmount: number;
    txId: string;
  }
): Promise<EmailResult> {
  const html = `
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

  return sendMail({
    to,
    subject: `Payment Confirmation - ${paymentDetails.provider}`,
    html
  });
}

// Test function
export async function testEmail(): Promise<void> {
  console.log('Testing email functionality...');

  const testEmailAddress = 'test@example.com';

  // Test basic email
  const basicResult = await sendMail({
    to: testEmailAddress,
    subject: 'Loopay Test Email',
    html: '<h1>Hello from Loopay!</h1><p>This is a test email from the Loopay tools.</p>'
  });

  console.log('Basic email result:', basicResult);

  // Test payment notification
  const paymentResult = await sendPaymentNotification(testEmailAddress, {
    provider: 'Netflix',
    amount: 15.99,
    asset: 'USD',
    savingsAmount: 1.60,
    txId: 'ABCD1234567890'
  });

  console.log('Payment notification result:', paymentResult);
}

// Run test if this file is executed directly
if (require.main === module) {
  testEmail().catch(console.error);
}