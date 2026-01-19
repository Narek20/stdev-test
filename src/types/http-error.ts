export type HttpError = Error & {
  status?: number;
  code?: string;
};
