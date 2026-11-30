import { OAuth2Client } from 'google-auth-library';
import { UnauthorizedException } from '@nestjs/common';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export async function verifyGoogleToken(idToken: string) {
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      throw new UnauthorizedException('invalid google auth token');
    }
    return { email: payload.email, sub: payload.sub };
  } catch (error) {
    console.error('google token error', error);
    throw new UnauthorizedException('failed to verify token');
  }
}
