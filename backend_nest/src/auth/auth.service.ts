import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'prisma/prisma.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { verifyGoogleToken } from 'utils/verifyGoogleToken';
import { SocialLoginDto } from './dto/social-login.dto';
import { MailService } from 'src/mail/mail.service';
import { SendVerificationDto } from './dto/send-verification.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
  ) {}

  private verificationStore = new Map<
    string,
    { code: string; expiresAt: number; verified: boolean }
  >();

  //////////////////////////////////////////////////////////////////////////////////////

  // 인증번호 발송
  async sendVerificationCode(dto: SendVerificationDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException('This email is already registered.');
    }

    // 6자리 난수 생성
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5분 유효

    this.verificationStore.set(dto.email, { code, expiresAt, verified: false });

    // 메일 전송
    await this.mailService.sendMail({
      to: dto.email,
      subject: '[CatastrophAI] Your Verification Code',
      html: `<p>Your verification code is: <strong>${code}</strong> (Valid for 5 minutes)</p>`,
    });

    return { message: 'Verification code sent.' };
  }

  //////////////////////////////////////////////////////////////////////////////////////

  // 인증번호 검증
  verifyCode(dto: VerifyCodeDto) {
    const record = this.verificationStore.get(dto.email);

    if (!record) {
      throw new BadRequestException(
        'Please request a verification code first.',
      );
    }
    if (Date.now() > record.expiresAt) {
      this.verificationStore.delete(dto.email);
      throw new BadRequestException('Verification code has expired.');
    }
    if (record.code !== dto.code) {
      throw new BadRequestException('Invalid verification code.');
    }

    this.verificationStore.set(dto.email, { ...record, verified: true });
    return { message: 'Email verified successfully.' };
  }

  //////////////////////////////////////////////////////////////////////////////////////

  async signup(dto: SignupDto) {
    if (dto.password !== dto.passwordConfirm) {
      throw new BadRequestException('Passwords do not match.');
    }

    if (!dto.isTermsAgreed || !dto.isPrivacyAgreed) {
      throw new BadRequestException(
        'You must agree to both the Terms of Service and Privacy Policy. ',
      );
    }

    // 이메일 및 닉네임 중복 검사
    const [existingEmail, existingNickname] = await Promise.all([
      this.prisma.user.findUnique({ where: { email: dto.email } }),
      this.prisma.user.findFirst({ where: { nickname: dto.nickname } }),
    ]);

    if (existingEmail) {
      throw new ConflictException('This email is already in use.');
    }

    if (existingNickname) {
      throw new ConflictException('This nickname is already in use.');
    }

    // 비밀번호 암호화
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const now = new Date();

    // DB에 유저 생성
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        nickname: dto.nickname,
        password: hashedPassword,
        country: dto.country,
        termsAgreedAt: now,
        privacyAgreedAt: now,
      },
      select: {
        id: true,
        email: true,
        nickname: true,
        createdAt: true,
        role: true,
      },
    });

    const record = this.verificationStore.get(dto.email);

    if (!record || !record.verified) {
      throw new BadRequestException('Email verification is required.');
    }

    // 가입 성공 후 저장소에서 기록 삭제
    this.verificationStore.delete(dto.email);

    // 토큰 발급
    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload);

    return {
      message: 'Registration is successful.',
      accessToken,
      user,
    };
  }

  ////////////////////////////////////////////////////////////////////////////////

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new BadRequestException('Invalid email or password.');
    }

    if (!user.password) {
      throw new BadRequestException('This is a social login account.');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new BadRequestException('Invalid email or password.');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload);

    return {
      message: 'Login is successful.',
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
      },
    };
  }

  ////////////////////////////////////////////////////////////////////////////////

  async socialLogin(body: SocialLoginDto) {
    const { token, provider } = body;

    let email: string;
    let providerId: string;

    if (provider === 'google') {
      const payload = await verifyGoogleToken(token);
      email = payload.email;
      providerId = payload.sub;
    } else {
      throw new UnauthorizedException('Unsupported social login provider.');
    }

    let user = await this.prisma.user.findUnique({ where: { email } });

    let isNewUser = false;

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          provider,
          providerId,
          nickname: email.split('@')[0],
          country: '',
          privacyAgreedAt: null,
          termsAgreedAt: null,
        },
      });
      isNewUser = true;
    } else if (!user.termsAgreedAt || !user.privacyAgreedAt) {
      isNewUser = true;
    }

    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      isNewUser,
    };
  }
}
