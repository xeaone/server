import type Context from './context.ts';
import type { Handle } from './types.ts';

/*
https://infosec.mozilla.org/guidelines/web_security
https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
*/

/**
 * ## Headers
 * ```
 * content-security-policy: default-src 'self'; upgrade-insecure-requests;
 * cross-origin-embedder-policy: require-corp
 * cross-origin-resource-policy: same-origin
 * cross-origin-opener-policy: same-origin
 * origin-agent-cluster: ?1
 * referrer-policy: no-referrer
 * strict-transport-security: max-age=63072000; includeSubDomains; preload
 * x-content-type-options: nosniff
 * x-dns-prefetch-control: off
 * x-download-options: noopen
 * x-frame-options: deny
 * x-permitted-cross-domain-policies: none
 * x-xss-protection: 1; mode=block
 * ```
 */

type CrossOriginEmbedderPolicy = '' | 'unsafe-none' | 'require-corp' | 'credentialless';
type CrossOriginResourcePolicy = '' | 'same-site' | 'same-origin' | 'cross-origin';
type CrossOriginOpenerPolicy = '' | 'unsafe-none' | 'same-origin-allow-popups' | 'same-origin';

export default function Defenders(): Handle {
    const settings = {
        contentSecurityPolicyDefaultSrc: `'self'`,
        contentSecurityPolicyBaseUri: '',
        contentSecurityPolicyChildSrc: '',
        contentSecurityPolicyConnectSrc: '',
        contentSecurityPolicyFontSrc: '',
        contentSecurityPolicyFormAction: '',
        contentSecurityPolicyFrameAncestors: '',
        contentSecurityPolicyFrameSrc: '',
        contentSecurityPolicyImgSrc: '',
        contentSecurityPolicyManifestSrc: '',
        contentSecurityPolicyMediaSrc: '',
        contentSecurityPolicyObjectSrc: '',
        contentSecurityPolicyPrefetchSrc: '',
        contentSecurityPolicyStyleSrc: '',
        contentSecurityPolicyStyleSrcAttr: '',
        contentSecurityPolicyStyleSrcElem: '',
        contentSecurityPolicyScriptSrc: '',
        contentSecurityPolicyScriptSrcAttr: '',
        contentSecurityPolicyScriptSrcElem: '',
        contentSecurityPolicyWorkerSrc: '',
        contentSecurityPolicyTrustedTypes: '',
        contentSecurityPolicyRequireTrustedTypesFor: '',
        contentSecurityPolicyUpgradeInsecureRequests: 'upgrade-insecure-requests',
        crossOriginEmbedderPolicy: 'require-corp' as CrossOriginEmbedderPolicy,
        crossOriginResourcePolicy: 'same-origin' as CrossOriginResourcePolicy,
        crossOriginOpenerPolicy: 'same-origin' as CrossOriginOpenerPolicy,
        originAgentCluster: '?1',
        referrerPolicy: 'no-referrer',
        strictTransportSecurity: 'max-age=63072000; includeSubDomains; preload',
        xContentTypeOptions: 'nosniff',
        xDnsPrefetchControl: 'off',
        xDownloadOptions: 'noopen',
        xFrameOptions: 'deny',
        xPermittedCrossDomainPolicies: 'none',
        xXssProtection: '1; mode=block'
    };

    return function Handle(context: Context): void {
        // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cross-Origin-Embedder-Policy
        if (
            settings.contentSecurityPolicyDefaultSrc ||
            settings.contentSecurityPolicyBaseUri ||
            settings.contentSecurityPolicyChildSrc ||
            settings.contentSecurityPolicyConnectSrc ||
            settings.contentSecurityPolicyFontSrc ||
            settings.contentSecurityPolicyFormAction ||
            settings.contentSecurityPolicyFrameAncestors ||
            settings.contentSecurityPolicyFrameSrc ||
            settings.contentSecurityPolicyImgSrc ||
            settings.contentSecurityPolicyManifestSrc ||
            settings.contentSecurityPolicyMediaSrc ||
            settings.contentSecurityPolicyObjectSrc ||
            settings.contentSecurityPolicyPrefetchSrc ||
            settings.contentSecurityPolicyStyleSrc ||
            settings.contentSecurityPolicyStyleSrcAttr ||
            settings.contentSecurityPolicyStyleSrcElem ||
            settings.contentSecurityPolicyScriptSrc ||
            settings.contentSecurityPolicyScriptSrcAttr ||
            settings.contentSecurityPolicyScriptSrcElem ||
            settings.contentSecurityPolicyWorkerSrc ||
            settings.contentSecurityPolicyTrustedTypes ||
            settings.contentSecurityPolicyRequireTrustedTypesFor ||
            settings.contentSecurityPolicyUpgradeInsecureRequests
        ) {
            const data = [];

            if (settings.contentSecurityPolicyDefaultSrc)
                data.push(`default-src ${settings.contentSecurityPolicyDefaultSrc}`);
            if (settings.contentSecurityPolicyBaseUri)
                data.push(`base-uri ${settings.contentSecurityPolicyBaseUri}`);
            if (settings.contentSecurityPolicyChildSrc)
                data.push(`child-src ${settings.contentSecurityPolicyChildSrc}`);
            if (settings.contentSecurityPolicyConnectSrc)
                data.push(`connect-src ${settings.contentSecurityPolicyConnectSrc}`);
            if (settings.contentSecurityPolicyFontSrc)
                data.push(`font-src ${settings.contentSecurityPolicyFontSrc}`);
            if (settings.contentSecurityPolicyFormAction)
                data.push(`form-action ${settings.contentSecurityPolicyFormAction}`);

            if (settings.contentSecurityPolicyFrameAncestors)
                data.push(`frame-ancestors ${settings.contentSecurityPolicyFrameAncestors}`);
            if (settings.contentSecurityPolicyFrameSrc)
                data.push(`frame-src ${settings.contentSecurityPolicyFrameSrc}`);

            if (settings.contentSecurityPolicyImgSrc)
                data.push(`img-src ${settings.contentSecurityPolicyImgSrc}`);
            if (settings.contentSecurityPolicyManifestSrc)
                data.push(`manifest-src ${settings.contentSecurityPolicyManifestSrc}`);
            if (settings.contentSecurityPolicyMediaSrc)
                data.push(`media-src ${settings.contentSecurityPolicyMediaSrc}`);
            if (settings.contentSecurityPolicyObjectSrc)
                data.push(`object-src ${settings.contentSecurityPolicyObjectSrc}`);
            if (settings.contentSecurityPolicyPrefetchSrc)
                data.push(`prefetch-src ${settings.contentSecurityPolicyPrefetchSrc}`);

            if (settings.contentSecurityPolicyStyleSrc)
                data.push(`style-src ${settings.contentSecurityPolicyStyleSrc}`);
            if (settings.contentSecurityPolicyStyleSrcAttr)
                data.push(`style-src-attr ${settings.contentSecurityPolicyStyleSrcAttr}`);
            if (settings.contentSecurityPolicyStyleSrcElem)
                data.push(`style-src-elem ${settings.contentSecurityPolicyStyleSrcElem}`);

            if (settings.contentSecurityPolicyScriptSrc)
                data.push(`script-src ${settings.contentSecurityPolicyScriptSrc}`);
            if (settings.contentSecurityPolicyScriptSrcAttr)
                data.push(`script-src-attr ${settings.contentSecurityPolicyScriptSrcAttr}`);
            if (settings.contentSecurityPolicyScriptSrcElem)
                data.push(`script-src-elem ${settings.contentSecurityPolicyScriptSrcElem}`);

            if (settings.contentSecurityPolicyWorkerSrc)
                data.push(`worker-src ${settings.contentSecurityPolicyWorkerSrc}`);

            if (settings.contentSecurityPolicyTrustedTypes)
                data.push(`trusted-types ${settings.contentSecurityPolicyTrustedTypes}`);
            if (settings.contentSecurityPolicyRequireTrustedTypesFor)
                data.push(
                    `require-trusted-types-for ${settings.contentSecurityPolicyRequireTrustedTypesFor}`
                );

            if (settings.contentSecurityPolicyUpgradeInsecureRequests)
                data.push(`${settings.contentSecurityPolicyUpgradeInsecureRequests}`);

            context.response.setHeader('content-security-policy', data.join(';'));
        }

        if (settings.crossOriginEmbedderPolicy)
            context.response.setHeader('cross-origin-embedder-policy', settings.crossOriginEmbedderPolicy);

        if (settings.crossOriginOpenerPolicy)
            context.response.setHeader('cross-origin-opener-policy', settings.crossOriginOpenerPolicy);

        if (settings.crossOriginResourcePolicy)
            context.response.setHeader('cross-origin-resource-policy', settings.crossOriginResourcePolicy);

        if (settings.originAgentCluster)
            context.response.setHeader('origin-agent-cluster', settings.originAgentCluster);

        if (settings.referrerPolicy) context.response.setHeader('referrer-policy', settings.referrerPolicy);

        if (settings.strictTransportSecurity)
            context.response.setHeader('strict-transport-security', settings.strictTransportSecurity);

        if (settings.xDnsPrefetchControl)
            context.response.setHeader('x-dns-prefetch-control', settings.xDnsPrefetchControl);

        if (settings.xDownloadOptions)
            context.response.setHeader('x-download-options', settings.xDownloadOptions);

        if (settings.xPermittedCrossDomainPolicies)
            context.response.setHeader(
                'x-permitted-cross-domain-policies',
                settings.xPermittedCrossDomainPolicies
            );

        if (settings.xContentTypeOptions)
            context.response.setHeader('x-content-type-options', settings.xContentTypeOptions);

        if (settings.xFrameOptions) context.response.setHeader('x-frame-options', settings.xFrameOptions);

        if (settings.xXssProtection) context.response.setHeader('x-xss-protection', settings.xXssProtection);
    };
}
