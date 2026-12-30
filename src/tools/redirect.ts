import { Context } from '../context.ts';

export const redirect = (context: Context, location: string, status: number = 302) => {
    return context.end(status, { location });
};
