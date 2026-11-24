import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
  HttpException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'prisma/prisma.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
// import { verifyGoogleToken } from 'utils/verifyGoogleToken';
// import { verifyAppleToken } from 'utils/verifyAppleToken';
// import { SocialLoginDto } from './dto/social-login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  ////////////////////////////////////////////////////////////////////

  async signup(dto: SignupDto) {
    if (!dto.isTermsAgreed) {
      throw new BadRequestException(
        'You must agree to the Terms of Service to sign up.',
      );
    }

    if (!dto.isPrivacyAgreed) {
      throw new BadRequestException(
        'You must agree to the Privacy Policy to sign up.',
      );
    }

    if (dto.password !== dto.passwordConfirm) {
      throw new BadRequestException('Passwords do not match.');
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
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid email or password.');
      }

      if (!user.password) {
        throw new UnauthorizedException('This is a social login account.');
      }

      const isPasswordValid = await bcrypt.compare(dto.password, user.password);

      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid email or password.');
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
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      console.log('Login Unexpected Error:', error);
      throw new InternalServerErrorException(
        'An unexpected error occurred during login. Please try again later.',
      );
    }
  }

  ////////////////////////////////////////////////////////////////////////////////

  // async socialLogin(body: SocialLoginDto) {
  //   const { token, provider } = body;

  //   let email: string;
  //   let socialId: string;

  //   if (provider === 'google') {
  //     const payload = await verifyGoogleToken(token);
  //     email = payload.email;
  //     socialId = payload.sub;
  //   } else if (provider === 'apple') {
  //     const payload = await verifyAppleToken(token);
  //     email = payload.email;
  //     socialId = payload.sub;
  //   } else {
  //     throw new UnauthorizedException('Unsupported social login provider.');
  //   }

  //   // DB에서 이메일 혹은 소셜 ID로 기존 회원 확인
  //   let user = await this.prisma.user.findUnique({ where: { email } });

  //   let isNewUser = false;

  //   if (!user) {
  //     user = await this.prisma.user.create({
  //       data: {
  //         email,
  //         provider,
  //         socialId,
  //         nickname: email.split('@')[0],
  //       },
  //     });
  //     isNewUser = true;
  //   } else if (!user.termsAgreedAt || !user.privacyAgreedAt) {
  //     isNewUser = true;
  //   }

  //   const accessToken = this.jwtService.sign({ sub: user.id, email });

  //   return {
  //     accessToken,
  //     isNewUser,
  //   };
  // }
}
