import { client } from "@/api/client";
import { LoginDto } from "@/types/auth/LoginDto";

export const loginApi = async (loginPayload: LoginDto) => {
  const response = await client.post("/auth/login", {
    email: loginPayload.email,
    password: loginPayload.password,
  });
  return response.data;
};
