import { fromCognitoIdentityPool } from '@aws-sdk/credential-providers'

export const REGION = 'eu-north-1'

export const IDENTITY_POOL_ID =
  'eu-north-1:da66ba31-aa76-4931-9937-f4ddbfa45c18'

export const USER_POOL_ID = 'eu-north-1_HJQ1HUcVy'

export const USER_POOL_CLIENT_ID = '7m4o01kj9nd79rmf86r1dtvrrf'

export const BUCKET_NAME = 'cloudgallery-photos-009644552788'

export async function getAWSIdentity(idToken) {
  const logins = {
    [`cognito-idp.${REGION}.amazonaws.com/${USER_POOL_ID}`]: idToken,
  }

  const credentialsProvider = fromCognitoIdentityPool({
    identityPoolId: IDENTITY_POOL_ID,
    clientConfig: { region: REGION },
    logins,
  })

  return credentialsProvider()
}
