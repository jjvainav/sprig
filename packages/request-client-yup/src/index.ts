import { IResponse, RequestError, RequestErrorCode } from "@sprig/request-client";

/** The part of a yup schema that this package uses, so a schema from any yup release is accepted. */
export interface IYupSchema<T> {
    validate(value: unknown, options?: IYupValidateOptions): Promise<T>;
}

/** The options of yup's validate, written out so that this package doesn't depend on a yup release. */
export interface IYupValidateOptions {
    abortEarly?: boolean;
    context?: object;
    disableStackTrace?: boolean;
    recursive?: boolean;
    strict?: boolean;
    stripUnknown?: boolean;
}

/** Response handler that accepts a yup schema to extract and validate response data. */
export function validate<T>(response: IResponse, schema: IYupSchema<T>, options?: IYupValidateOptions): Promise<T> {
    return new Promise((resolve, reject) => {
        options = options || { stripUnknown: true };

        schema.validate(response.data, options)
            .then(resolve)
            .catch((err: { errors: string[] }) =>
                reject(new RequestError({
                    code: RequestErrorCode.invalidResponse,
                    message: err.errors.toString(),
                    request: response.request,
                    response
                })));
    });
}