/**
 *
 */
export const Handler = (...handles) => {
    return async (context) => {
        for (const handle of handles) {
            const result = await handle(context);
            if (result instanceof Response)
                return result;
        }
    };
};
//# sourceMappingURL=handler.js.map