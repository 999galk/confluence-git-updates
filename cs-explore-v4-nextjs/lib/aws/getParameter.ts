import { SSMClient, GetParameterCommand } from '@aws-sdk/client-ssm';

/**
 * Fetch a parameter from AWS SSM Parameter Store.
 * @param name The name of the parameter (e.g. '/kantata/api/token')
 * @param withDecryption Whether to decrypt SecureString (default: true)
 * @returns The string value of the parameter
 */
export async function getParameter(name: string, withDecryption: boolean = true): Promise<string> {
  console.log('[LIB][AWS][GET PARAMETER]');

  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'eu-west-1';

  if (!region) {
    throw new Error('[LIB][AWS][GET PARAMETER] AWS region is not defined in environment variables.');
  }

  const client = new SSMClient({ region });

  const command = new GetParameterCommand({
    Name: name,
    WithDecryption: withDecryption,
  });

  const response = await client.send(command);

  if (!response.Parameter?.Value) {
    throw new Error(`[LIB][AWS] SSM parameter "${name}" not found or empty.`);
  }

  return response.Parameter.Value;
}
