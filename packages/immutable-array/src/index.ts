export function findAndRemove<T>(array: T[], item: T): T[] {
    const index = array.indexOf(item);
    return index >= 0 ? remove(array, index) : array;
}

export function insert<T>(array: T[], index: number, item: T): T[] {
    return [...array.slice(0, index), item, ...array.slice(index)];
}

export function remove<T>(array: T[], index: number): T[] {
    return [...array.slice(0, index), ...array.slice(index + 1)];
}

export function replace<T>(array: T[], index: number, item: T): T[] {
    return index === array.length - 1
        ? [...array.slice(0, index), item]
        : [...array.slice(0, index), item, ...array.slice(index + 1)];
}

export default { findAndRemove, insert, remove, replace };