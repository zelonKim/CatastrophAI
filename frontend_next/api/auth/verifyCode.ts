import { client } from "../client";

export const verifyCode = async ({
  email,
  code,
}: {
  email: string;
  code: string;
}) => {
  const response = await client.post("/auth/verify-code", { email, code });
  return response.data;
};
