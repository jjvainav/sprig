import { randomInt } from "crypto";

const characters = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export = function randomString(length: number): string {
    if (!Number.isSafeInteger(length) || length < 0) {
        throw new Error("Length must be a non-negative integer: " + length);
    }

    let result = "";

    for (let i = 0; i < length; i++) {
        result += characters[randomInt(characters.length)];
    }

    return result;
}
