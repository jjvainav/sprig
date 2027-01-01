import { IResponse, RequestError, RequestErrorCode } from "@sprig/request-client";

/** The part of a zod schema that this package uses, so a schema from any zod release is accepted. */
export interface IZodSchema<T> {
    safeParse(data: unknown): { success: true, data: T } | { success: false, error: { message: string } };
}

/** Response handler that accepts a schema to extract and validate response data. */
export function validate<T>(response: IResponse, schema: IZodSchema<T>): T {
    const result = schema.safeParse(response.data);
    if (result.success) {
        return result.data;
    }

    throw new RequestError({
        code: RequestErrorCode.invalidResponse,
        message: result.error.message,
        request: response.request,
        response
    });
}