import * as zod from "zod";
import { IResponse, RequestError, RequestErrorCode } from "@sprig/request-client";

/** Response handler that accepts a schema to extract and validate response data. */
export function validate<T>(response: IResponse, schema: zod.ZodType<T>): T {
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