Pune aici fișierul oficial Tek Arabic Condensed Bold (.woff2 / .ttf) pentru titluri, apoi decomentează regula @font-face din src/index.css.
Verifică întotdeauna că fișierul conține glifele românești corecte cu virgulă jos: Ă, Â, Î, Ș, Ț (U+0218/U+0219, U+021A/U+021B).
Până la adăugarea fișierului local, site-ul folosește automat fallback-ul Google Fonts: 'Barlow Condensed' (subset latin-ext, weights 700/800).
