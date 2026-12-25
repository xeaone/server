import type { NodeRequest, NodeResponse } from '../types.ts';
/**
 * returns the entry path
 */
export declare const entryFolder: () => string;
/**
 * should convert a node request to web request
 */
export declare const toWebRequest: (request: NodeRequest) => Request;
export declare const toNodeResponse: (webResponse: Response, nodeResponse: NodeResponse) => NodeResponse;
//# sourceMappingURL=tool.d.ts.map