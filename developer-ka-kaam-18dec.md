# Vanta Dubai — Developer Ka Kaam

Tayyar: 18 December 2026
Ye document sirf developer (Shoaib) ke kaam ka hai. SEO content
tayyar hai, field aur code ban jaye to woh lag jayega.

## 1. Server deploy
GitHub par push kiya gaya code live server par lagayen.
Abhi live site par naya code nahi aaya: admin mein Category Pages
tab nahi hai, trailing slash redirect nahi hota, Gaming page par
ghalat image nazar aati hai.
Deploy ke baad hard refresh (Ctrl+Shift+R) karke check karein.

## 2. Category SEO fields
Admin -> SEO & Meta Tags mein Category Pages tab banayen.
Har category ke liye ye fields hon:
- SEO title (max 60 characters)
- Meta description (max 160 characters)
- Category page intro (1-2 paragraphs, links ke saath)
Categories: electronics, beauty, home-decor, fashion, watches,
wellness, gaming, luxury, tools.
5 categories ka content tayyar hai.

## 3. Blog editor ke maslay
18 December ko smartwatch blog publish karte waqt ye maslay mile:
- Table support nahi hai. Markdown table raw lines ki surat mein
  nazar aata hai.
- Content edit save nahi hota. Title, cover aur status badal jata
  hai, lekin blog ka content edit karne se save nahi hota.
- Meta title aur meta description ke fields nahi hain.
- Image upload ka path 404 deta hai. Upload honay ke baad image
  ka preview toota nazar aata hai aur path direct kholne par bhi
  404 aata hai.
- Blog delete kaam nahi karta.
- Slug field mein hyphen type nahi hota, slug title se khud banta
  hai. Slug seedha likhne ki sahulat ho.

## 4. Product editor ke fields
Product editor mein sirf description ka field hai. Ye fields
banayen:
- Specs / key features
- Meta description
- Image alt text
Cleanup content mein ye sab tayyar hai, field na honay ki wajah
se lag nahi saka.

## 5. Favicon field
Admin -> Logo & Branding mein favicon ka field hi nahi hai,
sirf logo upload hai. Favicon lagane ki jagah banayen.

## 6. Soft 404 aur crawler rendering
Search Console mein 42 pages Soft 404 hain, /category/beauty
samet. Google ko ye pages khaali nazar aate hain.
React site ka server-side rendering / prerender check karein taake
crawler ko poora content mile.
181 product pages crawled lekin not indexed hain, un ka content
cleanup chal raha hai, lekin rendering theek hona lazmi hai.

## 7. Tootay product URLs
Ye pages Product Not Found dete hain:
- /product/magnetic-mobile-stand
  (shop mein link hai, admin mein product nahi hai)
- /product/2-in-1-mini-washing-machine-with-drying-basket-for-socks-and-underwear
  (sitemap mein hai, asal product chhotay slug par hai)
- /product/key-features
  (sitemap mein hai, placeholder lagta hai)
In par sahi product par 301 redirect lagayen ya link aur sitemap
se hatayen.

## 8. Gaming page ki image
Gaming banner file ab khulti hai, lekin Gaming category page par
ab bhi ghalat Unsplash fashion image nazar aati hai.
Page par asal gaming banner lagayen.

## 9. Trailing slash aur duplicate URL
- /category/electronics/ slash ke saath khulta hai, redirect nahi
  hota. Ek hi URL rakhein.
- /category/beauty aur /category/health-beauty dono khulte hain.
  Ek par 301 redirect lagayen, sitemap wala URL rakhein.

## 10. Robots, canonical, schema, redirect code
- robots.txt mein /api/ ke Allow exceptions theek rakhein taake
  React pages ka content crawler ko mile.
- Har page par canonical tag check karein.
- Product aur Breadcrumb schema validate karein.
- Purane UUID product URLs ka redirect 301 hai ya 302, confirm
  karein. 301 hona chahiye.

## Deploy ke baad SEO wala kaam (developer ka nahi)
Ye sirf maloomat ke liye hai, developer ko nahi karna:
- Category SEO content lagana (tayyar hai)
- Search Console mein Soft 404 Validate fix
- 7 ahem URLs par ek ek karke Request indexing
- Smartwatch blog ka table theek karna
