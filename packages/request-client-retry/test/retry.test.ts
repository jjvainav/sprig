// in order for the mock to work it must be imported first
import { mockClear, mockResponse } from "@sprig/request-client-mock";
import client, { IRequestInterceptor, IRequestOptions, RequestError, RequestErrorCode } from "@sprig/request-client/dist/polyfill";
import { Readable } from "stream";
import { IRetryOptions, retry } from "../src"

const networkUnavailable: IRequestInterceptor = context => context.reject(new RequestError({
    code: RequestErrorCode.networkUnavailable,
    message: "Network unavailable.",
    request: context.request
}));

async function countRetries(request: Partial<IRequestOptions>, options: IRetryOptions, ...interceptors: IRequestInterceptor[]): Promise<number> {
    let count = 0;
    await expect(interceptors
        .reduce((request, interceptor) => request.use(interceptor), client.request({ url: "http://localhost", ...request }))
        .withResponseInterceptor(retry({ ...options, attempts: 2, on: async () => { count++; } }))
        .invoke()).rejects.toBeInstanceOf(RequestError);

    return count;
}

describe("request retry", () => { 
    beforeEach(() => {
        mockClear();
    });

    test("each request gets its own retries when sharing an interceptor", async () => {
        const { requests } = mockResponse({ status: 408 });
        const shared = retry({ attempts: 2 });
        const url = "http://localhost";

        await expect(client.request({ url }).withResponseInterceptor(shared).invoke()).rejects.toBeInstanceOf(RequestError);
        expect(requests).toHaveLength(3);
        await expect(client.request({ url }).withResponseInterceptor(shared).invoke()).rejects.toBeInstanceOf(RequestError);
        expect(requests).toHaveLength(6);
    });

    test("concurrent invocations of the same request get separate retries", async () => {
        const { requests } = mockResponse({ status: 408 });
        const shared = retry({ attempts: 2 });
        const request = client.request({ url: "http://localhost" });

        await Promise.all([
            expect(request.invoke().thenUse(shared)).rejects.toBeInstanceOf(RequestError),
            expect(request.invoke().thenUse(shared)).rejects.toBeInstanceOf(RequestError)
        ]);
        expect(requests).toHaveLength(6);
    });

    test("with interceptor", async () => {
        mockResponse({ status: 500 });

        let countBefore = 0;
        let countAfter = 0;

        try {
            await client.request({
                method: "GET",
                url: "http://localhost"
            })
            .invoke()
            .thenUse(() => countBefore++)
            .thenUse(retry({
                attempts: 3,
                retryResponse: [500]
            }))
            .thenUse(() => countAfter++);

            fail();
        }
        catch(err: any) {
            expect(countBefore).toBe(4); // one for the first request and three retries
            expect(countAfter).toBe(1);
            expect(err.code).toBe(RequestErrorCode.httpError);
            expect(err.response).toBeDefined();
            expect(err.response.status).toBe(500);
        }
    });

    test("with interceptor add to request", async () => {
        mockResponse({ status: 500 });

        let countBefore = 0;
        let countAfter = 0;

        try {
            await client.request({
                method: "GET",
                url: "http://localhost"
            })
            .withResponseInterceptor(() => countBefore++)
            .withResponseInterceptor(retry({
                attempts: 3,
                retryResponse: [500]
            }))
            .invoke()
            .thenUse(() => countAfter++);

            fail();
        }
        catch(err: any) {
            expect(countBefore).toBe(4); // one for the first request and three retries
            expect(countAfter).toBe(1);
            expect(err.code).toBe(RequestErrorCode.httpError);
            expect(err.response).toBeDefined();
            expect(err.response.status).toBe(500);
        }
    });
    
    test("with retry handler and event callbacks", async () => {
        mockResponse({ status: 500 });

        let count = 0;
        
        try {
            await client.request({
                method: "GET",
                url: "http://localhost"
            })
            .invoke()
            .thenUse(retry({ 
                attempts: 3,
                retryResponse: response => response.status === 500,
                on: () => { 
                    count++;
                    return Promise.resolve();
                }
            }));
            
            fail();
        }
        catch(err: any) {
            expect(count).toBe(3);
            expect(err.code).toBe(RequestErrorCode.httpError);
            expect(err.response).toBeDefined();
            expect(err.response.status).toBe(500);
        }
    });

    test("with retry interceptor that succeeds on first retry", async () => {
        mockResponse({ status: 500 });

        let count = 0;
        const response = await client.request({
            method: "GET",
            url: "http://localhost"
        })
        .invoke()
        .thenUse(retry({ 
            attempts: 3,
            retryResponse: response => response.status === 500,
            on: () => { 
                count++;
                mockResponse({ status: 200 });
                return Promise.resolve();
            }
        }));

        expect(count).toBe(1);
        expect(response.status).toBe(200);
    });

    test.each<[IRequestOptions["method"], number]>([
        [undefined, 2],
        ["GET", 2],
        ["PUT", 2],
        ["DELETE", 2],
        ["POST", 0],
        ["PATCH", 0]
    ])("with default options and method %s", async (method, expected) => {
        mockResponse({ status: 408 });
        expect(await countRetries({ method }, {})).toBe(expected);

        mockResponse({ status: 504 });
        expect(await countRetries({ method }, {})).toBe(expected);

        expect(await countRetries({ method }, {}, networkUnavailable)).toBe(expected);
    });

    test("with a body that can only be read once", async () => {
        const request: Partial<IRequestOptions> = { method: "PUT", data: Readable.from(["hello"]) };
        mockResponse({ status: 408 });

        expect(await countRetries(request, {})).toBe(0);
        expect(await countRetries(request, {}, networkUnavailable)).toBe(0);
        expect(await countRetries(request, { retryResponse: [408] })).toBe(0);
        expect(await countRetries(request, { retryError: () => true })).toBe(0);
    });

    test("with a request interceptor that creates a new body for each attempt", async () => {
        mockResponse({ status: 408 });

        const newBody: IRequestInterceptor = context => context.next({
            ...context,
            request: Object.assign(context.request.withHeader("X-Test", "1"), { options: { ...context.request.options, data: Readable.from(["hello"]) } })
        });

        expect(await countRetries({ method: "PUT" }, {}, newBody)).toBe(2);
    });

    test("with options that ask to retry a POST", async () => {
        mockResponse({ status: 408 });

        expect(await countRetries({ method: "POST" }, { retryResponse: [408] })).toBe(2);
        expect(await countRetries({ method: "POST" }, { retryError: error => error.code === RequestErrorCode.timeout })).toBe(2);
    });

    test("with a method changed by a request interceptor", async () => {
        mockResponse({ status: 408 });

        const post: IRequestInterceptor = context => context.next({
            ...context,
            request: Object.assign(context.request.withHeader("X-Test", "1"), { options: { ...context.request.options, method: "POST" } })
        });

        expect(await countRetries({ method: "GET" }, {}, post)).toBe(0);
    });
});