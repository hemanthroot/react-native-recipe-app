import { ScrollViewStyleReset } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

/**
 * This file is web-only and used to configure the root HTML for every page in the web app.
 * Learn more: https://docs.expo.dev/router/appearance/#root-html
 */
export default function Root({ children }: PropsWithChildren) {
    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
                <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />

                {/* SEO - CulinaShare */}
                <title>CulinaShare | Cinematic Recipe Discovery</title>
                <meta name="description" content="Experience culinary excellence with CulinaShare. Discover premium recipes, curate your library, and master the art of cooking with our cinematic platform." />
                <meta name="keywords" content="recipes, cooking, gourmet, culinary, culinashare, food, masterclass" />

                {/* Open Graph / Social Sharing */}
                <meta property="og:title" content="CulinaShare | Cinematic Recipe Discovery" />
                <meta property="og:description" content="Discover premium recipes and master your kitchen with CulinaShare's high-end culinary platform." />
                <meta property="og:type" content="website" />
                <meta property="og:site_name" content="CulinaShare" />

                {/* Favicon & Theme */}
                <link rel="icon" type="image/png" href="/favicon.png" />
                <meta name="theme-color" content="#064e3b" />

                <ScrollViewStyleReset />

                {/* CSS Reset for premium look */}
                <style dangerouslySetInnerHTML={{
                    __html: `
          body { 
            background-color: #022c22; 
            margin: 0;
            padding: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          }
          * { box-sizing: border-box; }
        ` }} />
            </head>
            <body>{children}</body>
        </html>
    );
}
