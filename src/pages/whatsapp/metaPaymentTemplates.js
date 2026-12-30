// Official Meta Verified WhatsApp Templates for HiveRift Softwares Pvt. Ltd.
// Includes 6 Meta Pre-Approved Lead Nurturing / Follow-up Templates & 11 Payment / Utility Templates

export const RAZORPAY_GENERAL_LINK = 'https://razorpay.me/@hiveriftsoftwaresprivatelimit';

/**
 * 6 Official Meta Approved Lead Response & Follow-up Templates
 */
export const META_LEAD_TEMPLATES = [
  {
    id: 'hiverift_lead_received',
    name: 'hiverift_lead_received',
    title: 'Instant Lead Response (Lead Received)',
    category: 'Marketing',
    group: 'lead_followup',
    badge: 'Lead Received',
    purpose: 'Instant response sent when a new enquiry is received from a prospect.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Lead / Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
    ],
    templateBody: `Hi {{1}},
Thank you for your interest in HiveRift Softwares!
We've received your enquiry and would love to learn more about your business requirements.
Please let us know when we can connect with you for a quick discussion.
Regards,
Team HiveRift`,
  },
  {
    id: 'hiverift_unable_to_connect',
    name: 'hiverift_unable_to_connect',
    title: 'Unable to Connect (Missed Call Follow-up)',
    category: 'Utility',
    group: 'lead_followup',
    badge: 'Missed Call',
    purpose: 'Follow-up message when you tried calling the prospect but could not get through.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Lead / Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
    ],
    templateBody: `Hi {{1}},
We tried reaching you regarding your enquiry with HiveRift Softwares but couldn't get through.
We'd be happy to discuss your requirements and answer any questions you may have.
Please share a suitable time for a quick call.
Regards,
Team HiveRift`,
  },
  {
    id: 'hiverift_after_call1',
    name: 'hiverift_after_call1',
    title: 'After Successful Conversation (Connected)',
    category: 'Marketing',
    group: 'lead_followup',
    badge: 'Connected',
    purpose: 'Follow-up message sent right after a productive call to thank the prospect and advance discussions.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Lead / Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
    ],
    templateBody: `Hi {{1}},
It was a pleasure speaking with you!
Thank you for taking the time to discuss your requirements with our team.
As discussed, we'd be happy to help you explore the right solutions for your business.
We look forward to taking this conversation forward.
Regards,
Team HiveRift`,
  },
  {
    id: 'hiverift_followup_1',
    name: 'hiverift_followup_1',
    title: 'First Follow-up (After 2 days)',
    category: 'Marketing',
    group: 'lead_followup',
    badge: 'Follow-up 1',
    purpose: 'First follow-up sent 2 days after enquiry to re-engage the prospect.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Lead / Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
    ],
    templateBody: `Hi {{1}},
Just following up on your enquiry with HiveRift Softwares.
We'd love to understand your requirements better and explore how we can help your business.
Would you be available for a quick discussion?
Regards,
Team HiveRift`,
  },
  {
    id: 'hiverift_followup_2',
    name: 'hiverift_followup_2',
    title: 'Second Follow-up (After another 2 days)',
    category: 'Marketing',
    group: 'lead_followup',
    badge: 'Follow-up 2',
    purpose: 'Second follow-up sent after another 2 days checking in with the prospect.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Lead / Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
    ],
    templateBody: `Hi {{1}},
Hope you're doing well!
We're checking in regarding your enquiry with HiveRift Softwares.
Please let us know if you're still interested in discussing your business requirements. We'd be happy to take the conversation forward.
Regards,
Team HiveRift`,
  },
  {
    id: 'hiverift_final_followup1',
    name: 'hiverift_final_followup1',
    title: 'Final Follow-up',
    category: 'Marketing',
    group: 'lead_followup',
    badge: 'Final Follow-up',
    purpose: 'Final polite follow-up before closing the cold lead.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Lead / Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
    ],
    templateBody: `Hi {{1}},
We're reaching out one last time regarding your enquiry with HiveRift Softwares.
We understand you may have other priorities at the moment.
If you'd still like to explore our services, simply reply to this message. We'd be happy to assist you.
Thank you for considering HiveRift Softwares.
Regards,
Team HiveRift`,
  },
];

export const META_PAYMENT_TEMPLATES = [
  {
    id: 'payment_link_shared',
    name: 'payment_link_shared',
    title: 'Payment Link Shared',
    category: 'Utility',
    group: 'links',
    badge: 'Link',
    purpose: 'Share a Razorpay payment link with a customer for an agreed service, invoice or project payment.',
    buttonText: 'Make Payment',
    buttonUrl: RAZORPAY_GENERAL_LINK,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Amount', placeholder: 'e.g. ₹15,000', default: '₹15,000' },
    ],
    templateBody: `Hi {{1}},
Your payment request for {{2}} is ready.
Amount: {{3}}
You can complete your payment using the secure Razorpay payment link below.
If you have already completed the payment, please ignore this message.
Thank you,
HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'payment_reminder',
    name: 'payment_reminder',
    title: 'Payment Reminder',
    category: 'Utility',
    group: 'reminders',
    badge: 'Reminder',
    purpose: 'Remind a customer about an outstanding payment related to an existing project or service.',
    buttonText: 'Pay Now',
    buttonUrl: RAZORPAY_GENERAL_LINK,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Pending Amount', placeholder: 'e.g. ₹15,000', default: '₹15,000' },
    ],
    templateBody: `Hi {{1}},
This is a reminder regarding your pending payment for {{2}}.
Pending Amount: {{3}}
If you haven't completed the payment yet, you can use the payment link below.
If payment has already been made, please disregard this reminder.
Thank you,
HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'payment_due_today',
    name: 'payment_due_today',
    title: 'Payment Due Today',
    category: 'Utility',
    group: 'reminders',
    badge: 'Due Today',
    purpose: 'Notify a customer that an agreed payment is due today.',
    buttonText: 'Pay Now',
    buttonUrl: RAZORPAY_GENERAL_LINK,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Amount Due', placeholder: 'e.g. ₹15,000', default: '₹15,000' },
    ],
    templateBody: `Hi {{1}},
This is a reminder that your payment for {{2}} is due today.
Amount Due: {{3}}
Please complete the payment using the link below.
If you have already paid, kindly ignore this message.
Regards,
HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'overdue_payment_reminder',
    name: 'overdue_payment_reminder',
    title: 'Overdue Payment Reminder',
    category: 'Utility',
    group: 'reminders',
    badge: 'Overdue',
    purpose: 'Notify a customer about a payment that has passed its agreed due date.',
    buttonText: 'Make Payment',
    buttonUrl: RAZORPAY_GENERAL_LINK,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Pending Amount', placeholder: 'e.g. ₹15,000', default: '₹15,000' },
      { key: 'var4', label: 'Due Date', placeholder: 'e.g. 5 November 2026', default: '5 November 2026' },
    ],
    templateBody: `Hi {{1}},
Our records indicate that the payment for {{2}} is still outstanding.
Pending Amount: {{3}}
Due Date: {{4}}
Please arrange the payment at your earliest convenience using the link below.
If you have already completed the payment, please share your payment confirmation with us.
Regards,
HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'payment_received',
    name: 'payment_received',
    title: 'Payment Received Confirmation',
    category: 'Utility',
    group: 'received',
    badge: 'Confirmed',
    purpose: 'Confirm that a customer payment has been successfully received.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Amount Received', placeholder: 'e.g. ₹15,000', default: '₹15,000' },
      { key: 'var3', label: 'For / Service', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var4', label: 'Payment Reference', placeholder: 'e.g. pay_ABC123456', default: 'pay_' + Math.floor(100000 + Math.random() * 900000) },
    ],
    templateBody: `Hi {{1}},
We have successfully received your payment.
Amount Received: {{2}}
For: {{3}}
Payment Reference: {{4}}
Thank you for choosing HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'payment_failed',
    name: 'payment_failed',
    title: 'Payment Failed Notification',
    category: 'Utility',
    group: 'refunds',
    badge: 'Failed',
    purpose: 'Notify a customer when a payment attempt has failed or was unsuccessful.',
    buttonText: 'Try Payment Again',
    buttonUrl: RAZORPAY_GENERAL_LINK,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Payment Amount', placeholder: 'e.g. ₹15,000', default: '₹15,000' },
    ],
    templateBody: `Hi {{1}},
We couldn't confirm the payment for {{2}}.
Payment Amount: {{3}}
Payment Status: Failed
You may try completing the payment again using the link below.
If the amount has already been deducted from your account, please contact us before making another payment.
Regards,
HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'invoice_shared',
    name: 'invoice_shared',
    title: 'Invoice Shared',
    category: 'Utility',
    group: 'links',
    badge: 'Invoice',
    purpose: 'Inform a customer that an invoice has been generated and shared.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Invoice Number', placeholder: 'e.g. HR-INV-1025', default: 'HR-INV-1025' },
      { key: 'var4', label: 'Invoice Amount', placeholder: 'e.g. ₹15,000', default: '₹15,000' },
      { key: 'var5', label: 'Payment Due Date', placeholder: 'e.g. 5 November 2026', default: '5 November 2026' },
    ],
    templateBody: `Hi {{1}},
Your invoice for {{2}} has been generated.
Invoice Number: {{3}}
Invoice Amount: {{4}}
Payment Due Date: {{5}}
Please refer to the invoice shared with you for the complete payment details.
Thank you,
HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'partial_payment_received',
    name: 'partial_payment_received',
    title: 'Partial Payment Received',
    category: 'Utility',
    group: 'received',
    badge: 'Partial',
    purpose: 'Confirm receipt of an instalment or partial payment.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Amount Received', placeholder: 'e.g. ₹10,000', default: '₹10,000' },
      { key: 'var4', label: 'Total Project Amount', placeholder: 'e.g. ₹45,000', default: '₹45,000' },
      { key: 'var5', label: 'Remaining Balance', placeholder: 'e.g. ₹35,000', default: '₹35,000' },
    ],
    templateBody: `Hi {{1}},
We have received your partial payment for {{2}}.
Amount Received: {{3}}
Total Project Amount: {{4}}
Remaining Balance: {{5}}
Thank you for your payment. We will update our records accordingly.
Regards,
HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'outstanding_balance_reminder',
    name: 'outstanding_balance_reminder',
    title: 'Outstanding Balance Reminder',
    category: 'Utility',
    group: 'reminders',
    badge: 'Balance',
    purpose: 'Remind a customer about the remaining balance after a partial payment.',
    buttonText: 'Pay Balance',
    buttonUrl: RAZORPAY_GENERAL_LINK,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Total Amount', placeholder: 'e.g. ₹45,000', default: '₹45,000' },
      { key: 'var4', label: 'Amount Received', placeholder: 'e.g. ₹10,000', default: '₹10,000' },
      { key: 'var5', label: 'Outstanding Balance', placeholder: 'e.g. ₹35,000', default: '₹35,000' },
    ],
    templateBody: `Hi {{1}},
This is a reminder regarding the remaining balance for {{2}}.
Total Amount: {{3}}
Amount Received: {{4}}
Outstanding Balance: {{5}}
You can complete the remaining payment using the link below.
If you have already paid the balance, please ignore this message.
Regards,
HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'refund_initiated',
    name: 'refund_initiated',
    title: 'Refund Initiated',
    category: 'Utility',
    group: 'refunds',
    badge: 'Refund',
    purpose: 'Inform a customer that a refund has been initiated.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Refund Amount', placeholder: 'e.g. ₹5,000', default: '₹5,000' },
      { key: 'var4', label: 'Refund Reference', placeholder: 'e.g. RFND123456', default: 'RFND' + Math.floor(100000 + Math.random() * 900000) },
    ],
    templateBody: `Hi {{1}},
Your refund request for {{2}} has been initiated successfully.
Refund Amount: {{3}}
Refund Reference: {{4}}
The time taken for the refund to reflect in your account may depend on your bank or payment provider.
Regards,
HiveRift Softwares Pvt. Ltd.`,
  },
  {
    id: 'refund_processed',
    name: 'refund_processed',
    title: 'Refund Processed',
    category: 'Utility',
    group: 'refunds',
    badge: 'Refunded',
    purpose: 'Confirm that a refund has been processed by the payment provider.',
    buttonText: null,
    buttonUrl: null,
    variables: [
      { key: 'var1', label: 'Customer Name', placeholder: 'e.g. Rahul', autoFill: 'name', default: '' },
      { key: 'var2', label: 'Service / Project Name', placeholder: 'e.g. Website Development', default: 'Website Development' },
      { key: 'var3', label: 'Refund Amount', placeholder: 'e.g. ₹5,000', default: '₹5,000' },
      { key: 'var4', label: 'Refund Reference', placeholder: 'e.g. RFND123456', default: 'RFND' + Math.floor(100000 + Math.random() * 900000) },
    ],
    templateBody: `Hi {{1}},
Your refund for {{2}} has been processed.
Refund Amount: {{3}}
Refund Reference: {{4}}
Please check your original payment method or contact your bank for the credit status.
Thank you,
HiveRift Softwares Pvt. Ltd.`,
  },
];

export const ALL_META_TEMPLATES = [
  ...META_LEAD_TEMPLATES,
  ...META_PAYMENT_TEMPLATES,
];

export const TEMPLATE_GROUPS = [
  { id: 'all', label: 'All Templates (17)' },
  { id: 'lead_followup', label: 'Lead & Follow-up (6)' },
  { id: 'links', label: 'Links & Invoices (2)' },
  { id: 'reminders', label: 'Reminders (4)' },
  { id: 'received', label: 'Confirmations & Partial (2)' },
  { id: 'refunds', label: 'Failed & Refunds (3)' },
];

/**
 * Replaces {{1}}, {{2}}, etc. with values in parameters array
 */
export function interpolateTemplate(templateBody, parameters = []) {
  if (!templateBody) return '';
  let result = templateBody;
  parameters.forEach((val, idx) => {
    const placeholder = new RegExp(`\\{\\{${idx + 1}\\}\\}`, 'g');
    result = result.replace(placeholder, val || `{{${idx + 1}}}`);
  });
  return result;
}

