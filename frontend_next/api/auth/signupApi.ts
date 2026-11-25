import { client } from "@/api/client";
import { SignupDto } from "@/types/auth/SignupDto";

export const signupApi = async (signupPayload: SignupDto) => {
  const response = await client.post("/auth/signup", {
    email: signupPayload.email,
    nickname: signupPayload.nickname,
    password: signupPayload.password,
    passwordConfirm: signupPayload.passwordConfirm,
    country: signupPayload.country,
    isTermsAgreed: signupPayload.agreeTerms,
    isPrivacyAgreed: signupPayload.agreePrivacy,
  });
  return response.data;
};
