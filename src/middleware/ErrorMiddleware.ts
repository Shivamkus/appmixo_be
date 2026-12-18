import type { Response } from "express";

export const ErrorData = (
  res: Response,
  error: unknown,
  statusCode: number,
) => {
  const message =
    error instanceof Error ?  error.message : "Internal Server Error";

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

export const SuccessData = (
  res: Response,
  data: {} | [] | unknown,
  statusCode: number = 200 | 201,
  message: string = "Success",
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const handleErrorData = (error: unknown) => {
  const message =
    error instanceof Error ? error.message : "Internal Server Error";

  console.error("Error:", message);
};
