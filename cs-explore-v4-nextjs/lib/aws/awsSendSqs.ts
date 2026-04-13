import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

export async function sendToSqs(queueUrl: string, messageBody: any, awsRegionEnvVar: string) {
  // Try to resolve the region from the env var name or fallback to a default
  const resolvedRegion = process.env[awsRegionEnvVar] || process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'eu-west-1';

  const client = new SQSClient({ region: resolvedRegion });

  console.log('[LIB][AWS][SEND SQS] region:', resolvedRegion);

  const command = new SendMessageCommand({
    QueueUrl: queueUrl,
    MessageBody: JSON.stringify(messageBody),
    MessageGroupId: Date.now().toString(),
  });

  return client.send(command);
}
