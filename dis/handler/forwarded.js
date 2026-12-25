export default function Forwarded() {
    return (context) => {
        const forwarded = {
            by: [],
            for: [],
            host: [],
            proto: [],
        };
        const header = context.request.headers.get('forwarded') ?? '';
        const parts = header.toLowerCase().split(';');
        for (const part of parts) {
            const items = part.split(', ');
            for (const item of items) {
                const [name, itemValue] = item.split('=');
                if (name !== 'by' && name !== 'for' && name !== 'host' && name !== 'proto') {
                    continue;
                }
                const value = itemValue.startsWith('"') && itemValue.endsWith('"') ? itemValue.slice(1, -1) : itemValue;
                forwarded[name].push(value);
            }
        }
        // return forwarded;
    };
}
//# sourceMappingURL=forwarded.js.map