import Script from "next/script";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const VALID_GA = GA_ID && /^G-[A-Z0-9]+$/i.test(GA_ID) ? GA_ID : undefined;
const VALID_GTM = GTM_ID && /^GTM-[A-Z0-9]+$/i.test(GTM_ID) ? GTM_ID : undefined;

/**
 * Loads Google Tag Manager (if NEXT_PUBLIC_GTM_ID is set) or GA4 directly (if
 * only NEXT_PUBLIC_GA_MEASUREMENT_ID is set) after the page becomes
 * interactive, so analytics never delays first paint. When using GTM, add the
 * GA4 tag inside GTM instead of setting both IDs.
 */
export function Analytics() {
  if (VALID_GTM) {
    return (
      <>
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${VALID_GTM}');`}
        </Script>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${VALID_GTM}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
      </>
    );
  }

  if (VALID_GA) {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${VALID_GA}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${VALID_GA}');`}
        </Script>
      </>
    );
  }

  return null;
}
