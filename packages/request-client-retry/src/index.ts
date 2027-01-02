import { IResponse, IResponseInterceptor, RequestError, RequestErrorCode, IResponseInterceptorContext } from "@sprig/request-client";

export type RetryEvent = { response?: IResponse, error?: RequestError };
type NotOptional<T> = { readonly [key in keyof T]-?: T[key] };

export interface IRetryOptions {
    readonly attempts?: number;
    readonly delay?: number;
    /** 
     * Determines if a request should be retried for an error; this decides for every method. By default, a GET, PUT, or DELETE 
     * is retried when the network is unavailable or the request timed out. A POST or PATCH is not because the server may already 
     * have acted on it and doing so again could have a different result.
     */
    readonly retryError?: (error: RequestError) => boolean;
    /** Determines if a request should be retried for a response, either by status code or a callback; this decides for every method. By default, no response is retried. */
    readonly retryResponse?: ((response: IResponse) => boolean) | number[];
    readonly on?: (evt: RetryEvent) => Promise<void>;
}

const defaultRetryAttempts = 3;
const defaultRetryDelay = 0;
const defaultRetryOn = () => Promise.resolve();
const idempotentMethods = ["GET", "PUT", "DELETE"];
const defaultRetryError = (error: RequestError) => 
    idempotentMethods.indexOf(error.request.options.method || "GET") > -1 && 
    (error.code === RequestErrorCode.networkUnavailable || error.code === RequestErrorCode.timeout);
// by default do not retry for a failed response, this most likely indicates an error on the server and a retry probably won't be successful
const defaultRetryResponse = () => false;
const retryStatusCodes = (codes: number[]) => (response: IResponse) => {
    return codes.find(status => status === response.status) !== undefined;
};

function create(options: NotOptional<IRetryOptions>): IResponseInterceptor {
    const remaining = new WeakMap<object, number>();
    return async context => {
        // Older clients reuse the original request options across attempts.
        const invocation = context.invocation ?? context.request.options;
        const attempts = remaining.get(invocation) ?? options.attempts;
        if (!attempts || !shouldRetry(context, options)) {
            return context.next();
        }

        remaining.set(invocation, attempts - 1);
        if (options.on) {
            await options.on({ 
                response: context.response,
                error: context.error
            });
        }

        setTimeout(() => {
            // when attempting a retry call end to prevent interceptors farther down the chain from being invoked
            context.request.invoke()
                .then(response => context.end({
                    ...context,
                    response,
                    error: undefined
                }))
                .catch(error => context.end({
                    ...context,
                    response: undefined,
                    error
                }));
        }, 
        options.delay);
    };
}

function shouldRetry(context: IResponseInterceptorContext, options: NotOptional<IRetryOptions>): boolean {
    // sending the stream again would send an empty or incomplete body and the server could accept it
    if (isStream(context.request.options.data)) {
        return false;
    }

    // it's possible that an http status code raises an error so grab the response from the error
    const response = context.response || (context.error && context.error.response);
    let result = false;

    if (response) {
        result = Array.isArray(options.retryResponse)
            ? retryStatusCodes(options.retryResponse)(response)
            : options.retryResponse(response);
    }

    if (context.error) {
        result = result || options.retryError(context.error);
    }

    return result;
}

function isStream(data: any): boolean {
    return !!data && typeof data.pipe === "function";
}

/** An interceptor that will retry requests that failed. A request that sends a Node.js stream is never retried because a stream can only be read once. */
export function retry(options?: IRetryOptions): IResponseInterceptor {
    options = options || {};
    return create({
        attempts: options.attempts !== undefined ? options.attempts : defaultRetryAttempts,
        delay: options.delay !== undefined ? options.delay :  defaultRetryDelay,
        retryError: options.retryError || defaultRetryError,
        retryResponse: options.retryResponse || defaultRetryResponse,
        on: options.on || defaultRetryOn
    });
}