import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const REGION = 'us-east-1';

const ses = new SESClient({ region: REGION });

type SendEmailOptions = {
  to: string[];
  subject: string;
  htmlBody: string;
  textBody?: string;
  replyTo?: string[];
  from?: string;
};

export async function sendEmail({
  to,
  subject,
  htmlBody,
  textBody = '',
  replyTo = ['noreply@beta.contentsquare.com'],
  from = 'noreply@beta.contentsquare.com',
}: SendEmailOptions) {
  console.log('[LIB][AWS][SEND SES] region:', REGION);

  const command = new SendEmailCommand({
    Destination: { ToAddresses: to },
    Message: {
      Subject: { Charset: 'UTF-8', Data: subject },
      Body: {
        Html: { Charset: 'UTF-8', Data: htmlBody },
        Text: { Charset: 'UTF-8', Data: textBody }
      }
    },
    Source: from,
    ReplyToAddresses: replyTo
  });

  return ses.send(command);
}
