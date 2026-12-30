export const redirect = (context, location, status = 302) => {
    return context.end(status, { location });
};
//# sourceMappingURL=redirect.js.map