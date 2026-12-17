import type { Exclude } from './types.ts';

export const excluded = (method: string, path: string, excludes?: Exclude[]) => {
    return excludes
        ? excludes.some(
              ([excludeMethod, ...excludePaths]) =>
                  (excludeMethod.toLowerCase() === 'any' || excludeMethod.toUpperCase() === method) &&
                  excludePaths.some((excludePath) => new URLPattern({ pathname: excludePath }).test(path))
          )
        : false;
};
