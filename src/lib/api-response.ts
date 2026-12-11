import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getErrorMessage } from "@/lib/utils";

export interface ApiMeta {
  total?: number;
  page?: number;
  limit?: number;
  [key: string]: unknown;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta: ApiMeta | null;
}

export function ok<T>(
  data: T,
  meta: ApiMeta | null = null,
  status = 200
): NextResponse<ApiEnvelope<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      error: null,
      meta,
    },
    { status }
  );
}

export function fail(
  error: unknown,
  status = 400
): NextResponse<ApiEnvelope<null>> {
  if (error instanceof ZodError) {
    const message = error.issues
      .map((issue) => `${issue.path.join(".") || "field"}: ${issue.message}`)
      .join("; ");
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: message,
        meta: null,
      },
      { status: 422 }
    );
  }

  return NextResponse.json(
    {
      success: false,
      data: null,
      error: getErrorMessage(error),
      meta: null,
    },
    { status }
  );
}
