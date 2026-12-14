import { client } from "../client";

export const deleteReport = async (id: string) => {
  const response = await client.delete(`/report/${id}`);
  return response.data;
};
