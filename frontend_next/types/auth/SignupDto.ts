export interface SignupDto {
  email: string;
  nickname: string;
  password: string;
  passwordConfirm: string;
  country: string;
  agreeTerms: boolean;
  agreePrivacy: boolean;
}
