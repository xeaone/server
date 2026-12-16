export default function Cors(origin) {
    return (context) => {
        context.response.setHeader('Access-Control-Allow-Origin', origin);
    };
}
//# sourceMappingURL=cors.js.map