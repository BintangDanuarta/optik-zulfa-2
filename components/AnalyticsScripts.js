import Script from "next/script";

const GA_ID_PATTERN = /^(G|GT)-[A-Z0-9]{4,20}$/;
const ADS_ID_PATTERN = /^AW-[0-9]{6,20}$/;
const PIXEL_ID_PATTERN = /^[0-9]{8,20}$/;

export default function AnalyticsScripts() {
  const rawGaId = (process.env.NEXT_PUBLIC_GA_ID || "").trim();
  const rawAdsId = (process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "").trim();
  const rawPixelId = (process.env.NEXT_PUBLIC_META_PIXEL_ID || "").trim();

  const gaId = GA_ID_PATTERN.test(rawGaId) ? rawGaId : "";
  const googleAdsId = ADS_ID_PATTERN.test(rawAdsId) ? rawAdsId : "";
  const metaPixelId = PIXEL_ID_PATTERN.test(rawPixelId) ? rawPixelId : "";
  const primaryGtagId = gaId || googleAdsId;

  return (
    <>
      {primaryGtagId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryGtagId)}`}
            strategy="afterInteractive"
          />
          <Script id="oz-gtag-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              ${gaId ? `gtag('config', ${JSON.stringify(gaId)});` : ""}
              ${googleAdsId ? `gtag('config', ${JSON.stringify(googleAdsId)});` : ""}
            `}
          </Script>
        </>
      )}

      {metaPixelId && (
        <Script id="oz-meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
            document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', ${JSON.stringify(metaPixelId)});
            fbq('track', 'PageView');
          `}
        </Script>
      )}
    </>
  );
}
