import { client } from "@/api/client";

export interface SignerProfile {
  signId: string;
  signedAt: string;
  userId: string;
  nickname: string;
  avatarUrl: string | null;
  country: string | null;
}

export interface PactDetail {
  id: string;
  title: string;
  statement: string;
  category: string;
  goal: number;
  createdAt: string;
  signCount: number;
  recentSigners: SignerProfile[];
}

export const getPactDetail = async (pactId: string): Promise<PactDetail> => {
  const response = await client.get(`/pact/${pactId}`);
  return response.data;
};
