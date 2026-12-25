import nodemailer from "nodemailer";

// ============================================================
// INTERNSHIP EMAIL TYPES
// ============================================================

type InternshipEmailData = {
  name: string;
  email: string;
  applicationId: string;
  pdfBuffer: Buffer;
};

// ============================================================
// DONATION EMAIL TYPES
// ============================================================

type DonationEmailData = {
  donorName: string;
  donorEmail: string;
  donationReference: string;
  receiptNo: string;
  amount: number;
  currency: string;
  paymentId: string;
  donationType: string;
  requires80G: boolean;
  receiptPdfBuffer?: Buffer;
  verifyUrl: string;
};

type AdminDonationEmailData = {
  donorName: string;
  donorEmail: string;
  mobile: string;
  donationReference: string;
  receiptNo: string;
  amount: number;
  currency: string;
  paymentId: string;
  donationType: string;
  requires80G: boolean;
};

// ============================================================
// SMTP TRANSPORTER
// ============================================================

const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE =
  process.env.SMTP_SECURE !== undefined
    ? String(process.env.SMTP_SECURE).toLowerCase() === "true"
    : SMTP_PORT === 465;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_SECURE,


  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
  connectionTimeout: 15000,
  greetingTimeout: 10000,
  socketTimeout: 20000,
});

// ============================================================
// COMMON HELPERS
// ============================================================

function validateSMTP() {
  if (!process.env.SMTP_HOST) {
    throw new Error("SMTP_HOST is not configured.");
  }

  if (!process.env.SMTP_USER) {
    throw new Error("SMTP_USER is not configured.");
  }

  if (!process.env.SMTP_PASSWORD) {
    throw new Error("SMTP_PASSWORD is not configured.");
  }
}

function getFromAddress() {
  return (
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    ""
  );
}

const AJFT_LOGO_URL =
  process.env.AJFT_LOGO_URL ||
  "https://ajftrust.org/logo.png";

function logoHeader(subtitle: string) {
  const logo = escapeHtml(AJFT_LOGO_URL);
  const safeSubtitle = escapeHtml(subtitle);
  return `
    <div style="background:#12345a;padding:26px 22px;text-align:center;color:#ffffff;">
      <img src="${logo}" width="86" alt="Anand Jivan Foundation Trust"
        style="display:block;width:86px;height:auto;max-height:86px;object-fit:contain;margin:0 auto 13px;border:0;" />
      <div style="font-size:19px;font-weight:700;letter-spacing:.5px;">ANAND JIVAN FOUNDATION TRUST</div>
      <div style="font-size:12px;color:#e4edf7;margin-top:7px;">${safeSubtitle}</div>
    </div>
    <div style="height:4px;background:#c49a42;"></div>
  `;
}

function escapeHtml(value: string): string {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      };

      return entities[char];
    }
  );
}

function formatAmount(
  amount: number,
  currency: string
): string {
  const safeCurrency = /^[A-Z]{3}$/.test(
    String(currency || "").toUpperCase()
  )
    ? String(currency).toUpperCase()
    : "INR";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: safeCurrency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function assertSmtpAccepted(info: any, label: string) {
  const accepted = Array.isArray(info?.accepted) ? info.accepted : [];
  if (accepted.length === 0) {
    const rejected = Array.isArray(info?.rejected)
      ? info.rejected.join(", ")
      : "unknown recipient";
    throw new Error(`${label}: SMTP did not accept the recipient. Rejected: ${rejected}`);
  }
}

// ============================================================
// DONOR DONATION RECEIPT EMAIL
// ============================================================

export async function sendDonationReceiptEmail(
  data: DonationEmailData
) {
  validateSMTP();

  if (!data.donorEmail) {
    throw new Error("Donor email address is missing.");
  }

  const from = getFromAddress();

  const donorName = escapeHtml(data.donorName);
  const donationReference = escapeHtml(
    data.donationReference
  );
  const receiptNo = escapeHtml(data.receiptNo);
  const paymentId = escapeHtml(data.paymentId);
  const verifyUrl = escapeHtml(data.verifyUrl);
  const formattedAmount = formatAmount(
    data.amount,
    data.currency
  );

  const info = await transporter.sendMail({
    from: `"Anand Jivan Foundation Trust" <${from}>`,
    to: data.donorEmail,

    subject: `Donation Received Successfully - ${data.donationReference}`,

    text: `
Dear ${data.donorName},

Thank you for your generous contribution to Anand Jivan Foundation Trust.

Your donation payment has been successfully received.

Donation Reference: ${data.donationReference}
Receipt Number: ${data.receiptNo}
Donation Amount: ${formattedAmount}
Payment ID: ${data.paymentId}

${data.receiptPdfBuffer?.length ? "Your donation receipt is attached with this email." : "You can download your donation receipt using the verification link below."}

You can verify your receipt here:
${data.verifyUrl}

Thank you for supporting our charitable activities.

Regards,
Anand Jivan Foundation Trust
Darbhanga, Bihar, India
https://ajftrust.org
info@ajftrust.org
`,

    html: `
      <div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;border:1px solid #ddd">
        ${logoHeader("DONATION CONFIRMATION")}

        <div style="padding:28px">
          <h2 style="color:#16834a">Thank You for Your Donation!</h2>

          <p>Dear <strong>${donorName}</strong>,</p>

          <p>
            We sincerely thank you for your generous contribution
            to Anand Jivan Foundation Trust. Your payment has been
            successfully received.
          </p>

          <div style="background:#f5f9ff;padding:20px;border:1px solid #dce7f5;margin:20px 0">
            <h3 style="margin-top:0">Donation Details</h3>

            <p><strong>Donation Reference:</strong> ${donationReference}</p>
            <p><strong>Receipt Number:</strong> ${receiptNo}</p>
            <p><strong>Donation Amount:</strong> ${escapeHtml(formattedAmount)}</p>
            <p><strong>Payment ID:</strong> ${paymentId}</p>
            <p>
              <strong>Payment Status:</strong>
              <span style="color:green;font-weight:bold">SUCCESS</span>
            </p>
          </div>

          <p>
            ${data.receiptPdfBuffer?.length
              ? "Your donation receipt is attached to this email as a PDF."
              : "Your receipt is available to view and download using the verification link below."}
          </p>

          <p>
            <a href="${verifyUrl}"
              style="display:inline-block;background:#16834a;color:white;padding:12px 22px;text-decoration:none;border-radius:5px">
              Verify Donation Receipt
            </a>
          </p>

          <p>
            Thank you for helping us continue our charitable activities.
          </p>

          <hr/>

          <p style="font-size:13px;color:#666">
            Regards,<br/>
            <strong>Anand Jivan Foundation Trust</strong><br/>
            Darbhanga, Bihar, India<br/>
            <a href="https://ajftrust.org">ajftrust.org</a><br/>
            info@ajftrust.org
          </p>
        </div>
      </div>
    `,

    ...(data.receiptPdfBuffer?.length
      ? {
          attachments: [
            {
              filename: `AJFT-Donation-Receipt-${data.receiptNo}.pdf`,
              content: data.receiptPdfBuffer,
              contentType: "application/pdf",
            },
          ],
        }
      : {}),
  });

  assertSmtpAccepted(info, "Donor confirmation email");
  assertSmtpAccepted(info, "Donation receipt email");
  console.log("DONOR CONFIRMATION EMAIL ACCEPTED BY SMTP:", {
    messageId: info.messageId,
    response: info.response,
    accepted: info.accepted,
    rejected: info.rejected,
    pdfAttached: Boolean(data.receiptPdfBuffer?.length),
  });

  return info;
}

// ============================================================
// ADMIN DONATION NOTIFICATION EMAIL
// ============================================================

export async function sendAdminDonationNotification(
  data: AdminDonationEmailData
) {
  validateSMTP();

  const adminEmail =
    process.env.AJFT_ADMIN_EMAIL ||
    "info@ajftrust.org";

  const vendorEmails = String(process.env.AJFT_VENDOR_EMAIL || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const recipients = Array.from(new Set([adminEmail, ...vendorEmails]));
  const from = getFromAddress();

  const formattedAmount = formatAmount(
    data.amount,
    data.currency
  );

  const info = await transporter.sendMail({
    from: `"AJFT Donation System" <${from}>`,
    to: recipients,

    subject: `New Donation Received - ${data.receiptNo}`,

    text: `
Dear AJFT Admin,

A new donation has been successfully received.

Donor Name: ${data.donorName}
Donor Email: ${data.donorEmail}
Mobile: ${data.mobile}

Donation Reference: ${data.donationReference}
Receipt Number: ${data.receiptNo}
Amount: ${formattedAmount}
Payment ID: ${data.paymentId}
Donation Type: ${data.donationType}
80G Requested: ${data.requires80G ? "Yes" : "No"}

Payment Status: SUCCESS

Regards,
AJFT Donation System
`,

    html: `
      <div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;border:1px solid #ddd">
        <div style="background:#111;color:white;padding:22px;text-align:center">
          <h2 style="margin:0">AJFT DONATION NOTIFICATION</h2>
        </div>

        <div style="padding:25px">
          <h3 style="color:#16834a">
            New Donation Received Successfully
          </h3>

          <table style="width:100%;border-collapse:collapse">
            <tr>
              <td style="padding:10px;border:1px solid #ddd">Donor Name</td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(data.donorName)}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd">Donor Email</td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(data.donorEmail)}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd">Mobile</td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(data.mobile)}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd">Donation Reference</td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(data.donationReference)}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd">Receipt Number</td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(data.receiptNo)}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd">Amount</td>
              <td style="padding:10px;border:1px solid #ddd">
                <strong>${escapeHtml(formattedAmount)}</strong>
              </td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd">Payment ID</td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(data.paymentId)}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd">Donation Type</td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(data.donationType)}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd">80G Requested</td>
              <td style="padding:10px;border:1px solid #ddd">
                ${data.requires80G ? "Yes" : "No"}
              </td>
            </tr>
          </table>

          <p style="color:green;font-weight:bold">
            Payment Status: SUCCESS
          </p>

          <p style="font-size:13px;color:#666">
            This is an automated notification from
            Anand Jivan Foundation Trust donation system.
          </p>
        </div>
      </div>
    `,
  });

  assertSmtpAccepted(info, "AJFT admin/vendor notification");
  assertSmtpAccepted(info, "Admin donation email");
  console.log("AJFT ADMIN/VENDOR EMAIL ACCEPTED BY SMTP:", {
    messageId: info.messageId,
    response: info.response,
    accepted: info.accepted,
    rejected: info.rejected,
    recipients,
  });

  return info;
}

// ============================================================
// INTERNSHIP APPLICATION EMAIL
// Existing functionality retained
// ============================================================

export async function sendInternshipApplicationEmail(
  data: InternshipEmailData
) {
  validateSMTP();

  await transporter.verify();

  const from = getFromAddress();

  const info = await transporter.sendMail({
    from: `"Anand Jivan Foundation Trust" <${from}>`,

    to: data.email,

    subject: `AJFT Internship Application Received - ${data.applicationId}`,

    text: `
Dear ${data.name},

Thank you for applying for the Internship Programme of Anand Jivan Foundation Trust.

Your application has been successfully received.

Application ID: ${data.applicationId}

Please find your submitted Internship Application Form attached with this email.

You are required to:

1. Download and print the application form.
2. Paste your passport-size photograph.
3. Sign the application form.
4. Attach the required documents.
5. Submit the physical application at the AJFT office.

Please keep your Application ID safe for future status tracking.

Application Status:
SUBMITTED

Regards,

Anand Jivan Foundation Trust
Darbhanga, Bihar, India`,

    html: `
      <div style="font-family:Arial,sans-serif;max-width:680px;margin:auto;border:1px solid #ddd">
        ${logoHeader("INTERNSHIP PROGRAMME")}

        <div style="padding:28px">
          <h3>Application Received</h3>

          <p>Dear <strong>${escapeHtml(data.name)}</strong>,</p>

          <p>
            Thank you for applying for the Internship Programme
            of Anand Jivan Foundation Trust.
          </p>

          <div style="background:#fff7e8;border:1px solid #e4a23a;padding:16px;margin:20px 0">
            <strong>Application ID</strong><br/>
            <span style="font-size:20px;font-weight:bold;color:#c66b00">
              ${escapeHtml(data.applicationId)}
            </span>
          </div>

          <p>
            Your application form is attached to this email as a PDF.
          </p>

          <p>
            Please print the application form, paste your passport-size
            photograph, sign it and submit the physical application
            with the required documents at the AJFT office.
          </p>

          <p>
            Please keep your Application ID safe for future status tracking.
          </p>

          <hr/>

          <p style="font-size:13px;color:#666">
            Regards,<br/>
            <strong>Anand Jivan Foundation Trust</strong><br/>
            Darbhanga, Bihar, India
          </p>
        </div>
      </div>
    `,

    attachments: [
      {
        filename: `AJFT-Internship-${data.applicationId}.pdf`,
        content: data.pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });

  assertSmtpAccepted(info, "Internship application email");

  console.log(
    "INTERNSHIP EMAIL ACCEPTED BY SMTP:",
    info.messageId
  );

  console.log(
    "EMAIL RESPONSE:",
    info.response
  );

  return info;
}

// ============================================================
// AJFT INTERNSHIP LIFECYCLE EMAILS
// Six post-submission milestones. The initial SUBMITTED email
// remains handled by sendInternshipApplicationEmail() above.
// ============================================================

export type InternshipStage =
  | "PHYSICAL_RECEIVED"
  | "APPROVED"
  | "ACTIVE"
  | "COMPLETED"
  | "CERTIFICATE_GENERATED"
  | "CERTIFICATE_DELIVERED";

type InternshipStageEmailData = {
  name: string;
  email: string;
  applicationId: string;
  internshipArea: string;
  duration: string;
  internId?: string;
  certificateId?: string;
  paymentReference?: string;
  deliveryRemarks?: string;
};

const INTERNSHIP_STAGE_CONTENT: Record<
  InternshipStage,
  { subject: string; heading: string; message: string; nextStep: string }
> = {
  PHYSICAL_RECEIVED: {
    subject: "Physical Application Received",
    heading: "Physical Application Receipt Acknowledgement",
    message:
      "This is to formally acknowledge that the printed internship application and documents submitted by you have been received by Anand Jivan Foundation Trust. Receipt of documents does not, by itself, constitute approval of the internship.",
    nextStep:
      "Your application will proceed through the applicable scrutiny and verification process. Please retain your Application ID for future correspondence.",
  },
  APPROVED: {
    subject: "Internship Application Approved",
    heading: "Internship Application Approval Notification",
    message:
      "We are pleased to inform you that your internship application has been approved by Anand Jivan Foundation Trust, subject to the programme requirements and instructions communicated by the Trust.",
    nextStep:
      "Please preserve this communication for your records. The commencement of the internship will be confirmed through a separate status update or official instruction.",
  },
  ACTIVE: {
    subject: "Internship Programme Commencement",
    heading: "Internship Commencement Confirmation",
    message:
      "This is to inform you that your internship record has been updated to ACTIVE in the AJFT Internship Administration System.",
    nextStep:
      "You are required to follow the programme guidelines, assigned responsibilities, attendance requirements and instructions communicated by the Trust.",
  },
  COMPLETED: {
    subject: "Internship Programme Completion",
    heading: "Internship Completion Confirmation",
    message:
      "The AJFT Internship Administration System records your internship programme as COMPLETED. This notification confirms the status update and is not, by itself, a certificate of completion.",
    nextStep:
      "Your programme record and applicable certificate requirements will be reviewed before certificate processing.",
  },
  CERTIFICATE_GENERATED: {
    subject: "Internship Certificate Generated",
    heading: "Certificate Generation Notification",
    message:
      "This is to inform you that your internship certificate has been generated and recorded in the AJFT administration system.",
    nextStep:
      "Please note the Certificate ID mentioned below and retain this email for your records. Delivery or dispatch will be communicated separately.",
  },
  CERTIFICATE_DELIVERED: {
    subject: "Internship Certificate Delivery Update",
    heading: "Certificate Dispatch / Delivery Status",
    message:
      "The AJFT administration system has been updated to record your certificate as delivered or dispatched, as applicable to the delivery method recorded by the Trust.",
    nextStep:
      "Please retain your certificate and this communication for your academic and professional records. If you have not received the certificate, contact the Trust quoting your Application ID and Certificate ID.",
  },
};

/**
 * Sends a formal AJFT-branded email for an internship lifecycle milestone.
 * The caller must update the application and email tracking record separately.
 */
export async function sendInternshipStageEmail(
  stage: InternshipStage,
  data: InternshipStageEmailData
) {
  validateSMTP();

  if (!data.email || !/^\S+@\S+\.\S+$/.test(data.email)) {
    throw new Error("A valid student email address is required.");
  }
  if (!data.applicationId) {
    throw new Error("Application ID is required for internship email.");
  }

  const content = INTERNSHIP_STAGE_CONTENT[stage];
  if (!content) {
    throw new Error(`Unsupported internship email stage: ${stage}`);
  }

  const safeName = escapeHtml(data.name || "Applicant");
  const safeApplicationId = escapeHtml(data.applicationId);
  const safeArea = escapeHtml(data.internshipArea || "Not specified");
  const safeDuration = escapeHtml(data.duration || "Not specified");
  const safeInternId = escapeHtml(data.internId || "Not assigned");
  const safeCertificateId = escapeHtml(data.certificateId || "Not generated");
  const safeRemarks = escapeHtml(data.deliveryRemarks || "As per Trust records");
  const issueDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const from = getFromAddress();

  const info = await transporter.sendMail({
    from: `"Anand Jivan Foundation Trust" <${from}>`,
    to: data.email,
    subject: `${content.subject} | ${data.applicationId}`,
    text: `
ANAND JIVAN FOUNDATION TRUST
INTERNSHIP PROGRAMME
OFFICIAL SYSTEM COMMUNICATION

Date: ${issueDate}
To: ${data.name}
Subject: ${content.subject}

Dear ${data.name},

${content.message}

APPLICATION PARTICULARS
Application ID: ${data.applicationId}
Intern ID: ${data.internId || "Not assigned"}
Internship Area: ${data.internshipArea || "Not specified"}
Duration: ${data.duration || "Not specified"}
Certificate ID: ${data.certificateId || "Not generated"}
Payment Reference: ${data.paymentReference || "Not applicable"}

FURTHER INSTRUCTIONS
${content.nextStep}

Delivery remarks: ${data.deliveryRemarks || "As per Trust records"}

This is an electronically generated communication from the Internship Administration System of Anand Jivan Foundation Trust. Please preserve it for your records.

Regards,
Internship Administration
Anand Jivan Foundation Trust
Darbhanga, Bihar, India
https://ajftrust.org
info@ajftrust.org

This is an automated email. Please do not reply directly.
`,
    html: `
<div style="margin:0;background:#f1f4f8;padding:28px 12px;font-family:Arial,Helvetica,sans-serif;color:#263445;">
  <div style="max-width:700px;margin:0 auto;background:#fff;border:1px solid #d8e0ea;">
    ${logoHeader("OFFICIAL INTERNSHIP SYSTEM COMMUNICATION")}
    <div style="padding:30px 28px;">
      <div style="font-size:12px;color:#64748b;">DATE OF ISSUE: ${escapeHtml(issueDate)}</div>
      <h2 style="font-size:21px;line-height:1.4;color:#12345a;margin:20px 0;">${escapeHtml(content.heading)}</h2>
      <p style="font-size:14px;line-height:1.8;">To,<br><strong>${safeName}</strong></p>
      <p style="font-size:14px;line-height:1.8;">Dear ${safeName},</p>
      <p style="font-size:14px;line-height:1.9;">${escapeHtml(content.message)}</p>
      <div style="border:1px solid #d9e2ed;margin:24px 0;">
        <div style="background:#edf3f9;padding:13px 16px;font-weight:bold;color:#12345a;font-size:14px;">APPLICATION PARTICULARS</div>
        <table role="presentation" style="width:100%;border-collapse:collapse;font-size:13px;">
          <tr><td style="width:42%;padding:11px 14px;border-bottom:1px solid #e5eaf0;color:#526174;">Application ID</td><td style="padding:11px 14px;border-bottom:1px solid #e5eaf0;font-weight:bold;">${safeApplicationId}</td></tr>
          <tr><td style="padding:11px 14px;border-bottom:1px solid #e5eaf0;color:#526174;">Intern ID</td><td style="padding:11px 14px;border-bottom:1px solid #e5eaf0;">${safeInternId}</td></tr>
          <tr><td style="padding:11px 14px;border-bottom:1px solid #e5eaf0;color:#526174;">Internship Area</td><td style="padding:11px 14px;border-bottom:1px solid #e5eaf0;">${safeArea}</td></tr>
          <tr><td style="padding:11px 14px;border-bottom:1px solid #e5eaf0;color:#526174;">Duration</td><td style="padding:11px 14px;border-bottom:1px solid #e5eaf0;">${safeDuration}</td></tr>
          <tr><td style="padding:11px 14px;border-bottom:1px solid #e5eaf0;color:#526174;">Certificate ID</td><td style="padding:11px 14px;border-bottom:1px solid #e5eaf0;">${safeCertificateId}</td></tr>
          <tr><td style="padding:11px 14px;color:#526174;">Payment Reference</td><td style="padding:11px 14px;">${escapeHtml(data.paymentReference || "Not applicable")}</td></tr>
        </table>
      </div>
      <div style="background:#f7f9fc;border-left:4px solid #c49a42;padding:17px 18px;margin:22px 0;">
        <strong style="color:#12345a;font-size:14px;">FURTHER INSTRUCTIONS</strong>
        <p style="font-size:13px;line-height:1.8;margin:9px 0 0;">${escapeHtml(content.nextStep)}</p>
      </div>
      <p style="font-size:13px;line-height:1.8;color:#526174;"><strong>Delivery remarks:</strong> ${safeRemarks}</p>
      <p style="font-size:12px;line-height:1.8;color:#64748b;">This is an electronically generated communication from the Internship Administration System of Anand Jivan Foundation Trust. It records the status entered in the Trust's system and should be retained for reference.</p>
      <div style="border-top:1px solid #dce3eb;margin-top:26px;padding-top:20px;font-size:13px;line-height:1.8;">
        Yours faithfully,<br><strong>Internship Administration</strong><br><strong style="color:#12345a;">Anand Jivan Foundation Trust</strong><br>Darbhanga, Bihar, India<br><a href="https://ajftrust.org" style="color:#12345a;">ajftrust.org</a><br><a href="mailto:info@ajftrust.org" style="color:#12345a;">info@ajftrust.org</a>
      </div>
    </div>
    <div style="background:#12345a;padding:15px 20px;text-align:center;color:#dce8f5;font-size:11px;line-height:1.7;">AUTOMATED INSTITUTIONAL COMMUNICATION<br>Please do not reply directly to this email.</div>
  </div>
</div>`,
  });

  assertSmtpAccepted(info, `Internship ${stage} email`);
  console.log("AJFT INTERNSHIP STAGE EMAIL ACCEPTED BY SMTP:", {
    stage,
    messageId: info.messageId,
    applicationId: data.applicationId,
  });
  return info;
}
