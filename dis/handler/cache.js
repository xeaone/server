export default function Cache(options = {}) {
    options = {
        maxAge: 0,
        public: false,
        noStore: false,
        noCache: false,
        private: false,
        mustRevalidate: false,
        ...options,
    };
    return (context) => {
        const value = [];
        if (options.noStore) {
            value.push('no-store');
        }
        else {
            if (options.private) {
                value.push('private');
            }
            else if (options.public) {
                value.push('public');
            }
            if (options.noCache) {
                value.push(`no-cache`);
            }
            else {
                if (options.maxAge) {
                    value.push(`max-age=${options.maxAge}`);
                }
                if (options.mustRevalidate) {
                    value.push(`must-revalidate`);
                }
            }
        }
        context.response.setHeader('cache-control', value.join(', '));
    };
}
//# sourceMappingURL=cache.js.map