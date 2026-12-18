export interface Cookie {
    name: string;
    value: string;
    maxAge?: number;
    expires?: Date;
    domain?: string;
    path?: string;
    httpOnly?: boolean;
    secure?: boolean;
    partitioned?: boolean;
    priority?: 'low' | 'medium' | 'high';
    sameSite?: boolean | 'lax' | 'strict' | 'none';
}
export declare const getCookies: (cookies: string) => Cookie[];
export declare const setCookies: (cookies: Cookie[]) => string[];
//# sourceMappingURL=cookies.d.ts.map