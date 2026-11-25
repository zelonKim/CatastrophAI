export interface ServerError {
  message: string | string[];
  error?: string;
  statusCode: number;
}
