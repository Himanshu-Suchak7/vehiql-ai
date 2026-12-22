// Model output can carry long dashes, which the app's copy does not use.
export const withoutDashes = (text: string) => text.replace(/\s*\u2014\s*/g, ", ");
