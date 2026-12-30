import randomString from "../src";

const characters = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

describe("randomString", () => {
    test.each([0, 1, 10, 32, 171, 172, 1000])("returns a string of %d characters", length => {
        for (let i = 0; i < 1000; i++) {
            expect(randomString(length)).toHaveLength(length);
        }
    });

    test("can choose any of the characters at every position", () => {
        const seen = Array.from({ length: 32 }, () => new Set<string>());

        for (let i = 0; i < 2000; i++) {
            [...randomString(seen.length)].forEach((character, position) => seen[position].add(character));
        }

        const expected = [...characters].sort();
        seen.forEach(set => expect([...set].sort()).toEqual(expected));
    });

    test("gives every character the same chance", () => {
        const expected = 10000;
        const counts = new Map<string, number>();

        for (const character of randomString(characters.length * expected)) {
            counts.set(character, (counts.get(character) || 0) + 1);
        }

        expect(counts.size).toBe(characters.length);
        counts.forEach(count => {
            // ten standard deviations, so chance alone doesn't fail the test
            expect(Math.abs(count - expected)).toBeLessThan(1000);
        });
    });

    test.each([-1, 1.5, NaN, Infinity])("throws for a length of %d", length => {
        expect(() => randomString(length)).toThrow("Length must be a non-negative integer");
    });
});
