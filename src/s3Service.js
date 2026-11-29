import {
  S3Client,
  PutObjectCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3'

import {
  GetIdCommand,
  CognitoIdentityClient,
} from '@aws-sdk/client-cognito-identity'

import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

import {
  REGION,
  IDENTITY_POOL_ID,
  USER_POOL_ID,
  BUCKET_NAME,
  getAWSIdentity,
} from './awsConfig'

// Get Cognito Identity ID
async function getUserIdentity(idToken) {
  const identityClient = new CognitoIdentityClient({
    region: REGION,
  })

  const result = await identityClient.send(
    new GetIdCommand({
      IdentityPoolId: IDENTITY_POOL_ID,
      Logins: {
        [`cognito-idp.${REGION}.amazonaws.com/${USER_POOL_ID}`]: idToken,
      },
    }),
  )

  if (!result.IdentityId) {
    throw new Error('Could not obtain Cognito identity ID.')
  }

  return result.IdentityId
}

// Create authenticated S3 client
async function getS3Client(idToken) {
  const credentials = await getAWSIdentity(idToken)

  return new S3Client({
    region: REGION,
    credentials,
  })
}

// Upload photo to S3
export async function uploadPhoto(file, idToken) {
  const identityId = await getUserIdentity(idToken)
  const s3 = await getS3Client(idToken)

  const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`

  const key = `users/${identityId}/${fileName}`

  // Convert browser File into Uint8Array
  const fileBuffer = new Uint8Array(await file.arrayBuffer())

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: file.type,
    }),
  )

  return {
    id: key,
    name: file.name,
    key,
  }
}

// Load photos from S3
export async function getPhotos(idToken) {
  const identityId = await getUserIdentity(idToken)
  const s3 = await getS3Client(idToken)

  const prefix = `users/${identityId}/`

  const result = await s3.send(
    new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix,
    }),
  )

  const photos = await Promise.all(
    (result.Contents || []).map(async (object) => {
      const url = await getSignedUrl(
        s3,
        new GetObjectCommand({
          Bucket: BUCKET_NAME,
          Key: object.Key,
        }),
        { expiresIn: 3600 },
      )

      return {
        id: object.Key,
        key: object.Key,
        name: object.Key.split('/').pop(),
        url,
      }
    }),
  )

  return photos
}

// Delete photo from S3
export async function deletePhoto(key, idToken) {
  const identityId = await getUserIdentity(idToken)

  if (!key.startsWith(`users/${identityId}/`)) {
    throw new Error('You cannot delete another user’s photo.')
  }

  const s3 = await getS3Client(idToken)

  await s3.send(
    new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    }),
  )
}
