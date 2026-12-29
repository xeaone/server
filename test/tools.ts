import { connect } from 'node:http2';

export const port = 3000;

// export const request = async (
//     method: string,
//     path = '/',
//     body?: string,
//     headers: Record<string, string> = {},
// ): Promise<{
//     status: number | undefined;
//     text: string;
//     headers: Record<string, string | string[] | undefined>;
// }> => {
//     const client = connect(`http://127.0.0.1:${port}`);
//     const requestHeaders: Record<string, string> = { ...headers };
//
//     if (body !== undefined) {
//         requestHeaders['content-length'] = `${Buffer.byteLength(body)}`;
//     }
//
//     const stream = client.request({ ':method': method, ':path': path, ...requestHeaders });
//     const chunks: Buffer[] = [];
//     const response = new Promise<{
//         status: number | undefined;
//         text: string;
//         headers: Record<string, string | string[] | undefined>;
//     }>((resolve, reject) => {
//         stream.on('response', (responseHeaders) => {
//             stream.on('data', (chunk: Buffer) => chunks.push(chunk));
//             stream.on('end', () => {
//                 client.close();
//                 resolve({
//                     status: responseHeaders[':status'] as number | undefined,
//                     text: Buffer.concat(chunks).toString(),
//                     headers: responseHeaders,
//                 });
//             });
//         });
//         stream.on('error', reject);
//     });
//     stream.end(body);
//     return response;
// };
