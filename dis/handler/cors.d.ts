import type { Context } from '../types.ts';
export default function Cors({ maxAge, exposeHeaders, allowOrigin, allowHeaders, allowMethods, allowCredentials, }?: {
    maxAge?: string;
    allowOrigin?: string;
    exposeHeaders?: string;
    allowHeaders?: string;
    allowMethods?: string;
    allowCredentials?: string;
}): (context: Context) => Response | undefined;
//# sourceMappingURL=cors.d.ts.map