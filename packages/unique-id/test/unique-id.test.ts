import createId = require("..");

describe("createId", () => {
    test("returns 22 base62 characters by default", () => {
        for (let i = 0; i < 1000; i++) {
            expect(createId()).toMatch(/^[0-9a-zA-Z]{22}$/);
        }
    });

    test.each([1, 16, 22, 32])("returns the %d characters asked for", length => {
        for (let i = 0; i < 1000; i++) {
            expect(createId(length)).toHaveLength(length);
        }
    });

    test("returns a different id each time", () => {
        const ids = Array.from({ length: 1000 }, () => createId());

        expect(new Set(ids).size).toBe(ids.length);
    });
});
