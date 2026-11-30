import { client } from "../client";

export const sendVerificationCode = async (email: string) => {
  const response = await client.post("/auth/send-verification", { email });
  return response.data;
};
