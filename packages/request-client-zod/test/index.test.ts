import * as zod from "zod";
import * as zod3 from "zod/v3";
// in order for the mock to work it must be imported before request-client
import { mockClear, mockResponse } from "@sprig/request-client-mock";
import client, { RequestErrorCode } from "@sprig/request-client/dist/polyfill";
import { validate } from "../src";

interface IFoo {
    foo: string;
    foobar: {
        bar: string;
    }
}

const fooSchema = zod.object({
    foo: zod.string(),
    foobar: zod.object({
        bar: zod.string()
    })
});

describe("validate", () => {
    beforeEach(() => {
        mockClear();
    });

    test("with valid response data", async () => {
        mockResponse({ 
            status: 200,
            data: {
                foo: "foo",
                foobar: { bar: "bar" },
                bar: "bar"
            }
        });

        const result: IFoo = await client.request({
            method: "GET",
            url: "http://localhost"
        })
        .invoke()
        .then(response => validate(response, fooSchema));

        expect((<any>result).bar).toBeUndefined();
        expect(result.foo).toBe("foo");
        expect(result.foobar.bar).toBe("bar");
    });    

    test("with a zod 3 schema", async () => {
        mockResponse({ status: 200, data: { foo: "foo" } });

        const response = await client.request({ method: "GET", url: "http://localhost" }).invoke();
        const result: { foo: string } = validate(response, zod3.object({ foo: zod3.string() }));

        expect(result.foo).toBe("foo");
        expect(() => validate(response, zod3.object({ foo: zod3.number() })))
            .toThrow(expect.objectContaining({ code: RequestErrorCode.invalidResponse }));
    });

    test("with invalid response data that fails", async () => {
        mockResponse({ 
            status: 200,
            data: {
                foo: "foo",
                bar: "bar"
            }
        });

        try {
            await client.request({
                method: "GET",
                url: "http://localhost"
            })
            .invoke()
            .then(response => validate(response, fooSchema));

            fail();
        }
        catch(err: any) {
            expect(err.code).toBe(RequestErrorCode.invalidResponse);
        }
    });
});