import nodemailer from 'nodemailer';

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Build a clean ZINMATT Foundation HTML donation receipt email with 80G acknowledgment.
 */
export function buildDonationReceiptHtml(donation = {}) {
  const donorName = escapeHtml(donation.donorName || donation.fullName || 'Generous Supporter');
  const cause = escapeHtml(donation.cause || 'General Fund');
  const referenceId = escapeHtml(donation.referenceId || 'N/A');
  const paymentId = escapeHtml(donation.razorpayPaymentId || 'N/A');
  const currency = escapeHtml(donation.currency || 'INR');
  const cadenceLabel = donation.cadence === 'monthly' ? 'Monthly Contribution' : 'One-Time Contribution';
  const amountFormatted = Number(donation.amount || 0).toLocaleString('en-IN');
  const dateFormatted = new Date(donation.updatedAt || donation.createdAt || Date.now()).toLocaleDateString(
    'en-IN',
    { year: 'numeric', month: 'long', day: 'numeric' }
  );

  return `
    <div style="font-family: Inter, Arial, Helvetica, sans-serif; background-color: #FFF9F5; padding: 32px 16px; color: #242424;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 20px; overflow: hidden; border: 1px solid #FFEAD0; box-shadow: 0 8px 24px rgba(0,0,0,0.06);">
        <div style="background: linear-gradient(135deg, #FB7336, #FF9514); padding: 28px 32px; text-align: left; color: #FFFFFF;">
          <p style="margin: 0; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; opacity: 0.9;">
            Official Donation Receipt
          </p>
          <h1 style="margin: 8px 0 0; font-size: 24px; font-weight: 700; line-height: 1.25;">
            Thank You, ${donorName}!
          </h1>
        </div>

        <div style="padding: 28px 32px;">
          <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #444444;">
            We gratefully acknowledge receipt of your contribution to <strong>ZINMATT Foundation</strong>. Your support directly powers education, inclusive care, elderly welfare, and environmental initiatives across India.
          </p>

          <table style="width: 100%; border-collapse: collapse; background-color: #FFF9F5; border: 1px solid #FFEAD0; border-radius: 12px; overflow: hidden;">
            <tbody>
              <tr>
                <td style="padding: 12px 16px; font-size: 13px; color: #666666; border-bottom: 1px solid #FFEAD0;">Donor Name</td>
                <td style="padding: 12px 16px; font-size: 14px; font-weight: 700; text-align: right; border-bottom: 1px solid #FFEAD0;">${donorName}</td>
              </tr>
              <tr>
                <td style="padding: 12px 16px; font-size: 13px; color: #666666; border-bottom: 1px solid #FFEAD0;">Amount Paid</td>
                <td style="padding: 12px 16px; font-size: 16px; font-weight: 700; color: #FB7336; text-align: right; border-bottom: 1px solid #FFEAD0;">₹${amountFormatted} (${currency}) • ${cadenceLabel}</td>
              </tr>
              <tr>
                <td style="padding: 12px 16px; font-size: 13px; color: #666666; border-bottom: 1px solid #FFEAD0;">Selected Cause</td>
                <td style="padding: 12px 16px; font-size: 14px; font-weight: 600; text-align: right; border-bottom: 1px solid #FFEAD0;">${cause}</td>
              </tr>
              <tr>
                <td style="padding: 12px 16px; font-size: 13px; color: #666666; border-bottom: 1px solid #FFEAD0;">Donation Reference ID</td>
                <td style="padding: 12px 16px; font-size: 13px; font-family: monospace; font-weight: 700; text-align: right; border-bottom: 1px solid #FFEAD0;">${referenceId}</td>
              </tr>
              <tr>
                <td style="padding: 12px 16px; font-size: 13px; color: #666666; border-bottom: 1px solid #FFEAD0;">Razorpay Payment ID</td>
                <td style="padding: 12px 16px; font-size: 13px; font-family: monospace; font-weight: 700; text-align: right; border-bottom: 1px solid #FFEAD0;">${paymentId}</td>
              </tr>
              <tr>
                <td style="padding: 12px 16px; font-size: 13px; color: #666666;">Date</td>
                <td style="padding: 12px 16px; font-size: 13px; font-weight: 600; text-align: right;">${dateFormatted}</td>
              </tr>
            </tbody>
          </table>

          <div style="margin-top: 22px; padding: 14px 16px; background-color: #FAF6EE; border-left: 4px solid #FB7336; border-radius: 8px; font-size: 13px; line-height: 1.55; color: #444444;">
            <strong>Section 80G Tax Exemption Acknowledgment:</strong><br />
            Donations to ZINMATT Foundation qualify for 50% tax deduction under Section 80G of the Income Tax Act, 1961. Please retain this receipt along with your Reference ID (<strong>${referenceId}</strong>) and Razorpay Payment ID (<strong>${paymentId}</strong>) for your records.
          </div>

          <p style="margin: 24px 0 0; font-size: 12px; color: #888888; line-height: 1.5;">
            With gratitude,<br />
            <strong style="color: #242424;">ZINMATT Foundation</strong>
          </p>
        </div>
      </div>
    </div>
  `;
}

/**
 * Non-blocking email receipt dispatcher supporting Brevo API (BREVO_API_KEY)
 * or Nodemailer SMTP (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS).
 * Never throws so payment verification always returns 200 OK.
 */
export async function sendDonationReceiptEmail(donation) {
  try {
    if (!donation || !donation.email) {
      return { sent: false, reason: 'missing_donor_email' };
    }
    if (donation.sendReceipt === false) {
      return { sent: false, reason: 'receipt_opted_out' };
    }

    const donorName = donation.donorName || donation.fullName || 'Supporter';
    const subject = `Donation Receipt (${donation.referenceId || 'ZINMATT'}) — Thank You for Supporting ZINMATT Foundation`;
    const htmlContent = buildDonationReceiptHtml(donation);
    const fromEmail =
      process.env.EMAIL_FROM ||
      process.env.EMAIL_FROM_ADDRESS ||
      process.env.SMTP_USER;
    const fromName = process.env.EMAIL_FROM_NAME || 'ZINMATT Foundation';

    // Option 1: Brevo Transactional Email API
    if (process.env.BREVO_API_KEY) {
      if (!fromEmail) {
        console.error(
          '[DonationEmail] Brevo failed: sender email missing (set EMAIL_FROM, EMAIL_FROM_ADDRESS, or SMTP_USER)'
        );
        return { sent: false, provider: 'brevo', reason: 'missing_sender_email' };
      }

      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: fromName, email: fromEmail },
          to: [{ email: donation.email, name: donorName }],
          subject,
          htmlContent,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '');
        console.error('[DonationEmail] Brevo failed:', response.status, errorBody);
        return { sent: false, provider: 'brevo', status: response.status, errorBody };
      }

      console.log(`[DonationEmail] Sent via Brevo to ${donation.email}`);
      return { sent: true, provider: 'brevo' };
    }

    // Option 2: Nodemailer SMTP
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const port = Number(process.env.SMTP_PORT || 587);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: donation.email,
        subject,
        html: htmlContent,
      });

      console.log(`[DonationEmail] Sent via SMTP to ${donation.email}`);
      return { sent: true, provider: 'smtp' };
    }

    console.info(
      '[Receipt Email] Email credentials not configured (set BREVO_API_KEY or SMTP_*); skipping receipt email.'
    );
    return { sent: false, skipped: true };
  } catch (err) {
    console.warn('[Receipt Email Error]', err?.message || err);
    return { sent: false, error: err?.message || 'Failed to send email' };
  }
}

export default sendDonationReceiptEmail;
