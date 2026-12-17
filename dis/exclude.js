export const excluded = (method, path, excludes) => {
    return excludes
        ? excludes.some(([excludeMethod, ...excludePaths]) => (excludeMethod.toLowerCase() === 'any' || excludeMethod.toUpperCase() === method) &&
            excludePaths.some((excludePath) => new URLPattern({ pathname: excludePath }).test(path)))
        : false;
};
//# sourceMappingURL=exclude.js.map