import * as zod from "zod";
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

    test("with a schema that changes a type", async () => {
        mockResponse({ status: 200, data: { created: "2027-01-01T00:00:00.000Z" } });

        const response = await client.request({ method: "GET", url: "http://localhost" }).invoke();
        const result: { created: Date } = validate(response, zod.object({
            created: zod.string().transform(value => new Date(value))
        }));

        expect(result.created).toEqual(new Date("2027-01-01T00:00:00.000Z"));
    });

    test("with a schema that has a default", async () => {
        mockResponse({ status: 200, data: {} });

        const response = await client.request({ method: "GET", url: "http://localhost" }).invoke();
        const result: { foo: string } = validate(response, zod.object({ foo: zod.string().default("foo") }));

        expect(result.foo).toBe("foo");
    });

    test("with a generic function that takes any schema", async () => {
        const getData = async <TSchema extends zod.ZodTypeAny>(schema: TSchema): Promise<zod.infer<TSchema>> => {
            const response = await client.request({ method: "GET", url: "http://localhost" }).invoke();
            return validate(response, schema);
        };

        mockResponse({ status: 200, data: { foo: "foo", foobar: { bar: "bar" } } });

        const result: IFoo = await getData(fooSchema);

        expect(result.foobar.bar).toBe("bar");
    });

    test("with a call that names the type", async () => {
        mockResponse({ status: 200, data: { foo: "foo", foobar: { bar: "bar" } } });

        const response = await client.request({ method: "GET", url: "http://localhost" }).invoke();
        const result = validate<IFoo>(response, fooSchema);

        expect(result.foobar.bar).toBe("bar");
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