export interface Cookie {
    value: any;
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
export interface Cookies {
    [key: string]: Cookie;
}
export declare const getCookies: (cookies: string) => Cookies;
export declare const setCookies: (cookies: Cookies) => string[];
//# sourceMappingURL=cookies.d.ts.map