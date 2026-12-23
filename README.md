<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:b49423c87d538057a5c5caf13142c7df5dda3a5fa394717d5accbb62c96e8603 -->

# Hospet Company

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:79d136c154c3b3c03041bced7eed0ef97de8f6009767cff7e379df3194b22a6d -->

Customers call the selected service team before booking. After agreeing to proceed, they enter their name to open the service’s UPI payment options. The booking charge is non-refundable. Payment verification and booking confirmation happen manually outside the website.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

## Configure services

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:6091306ee47dbd982972e0aa19f9209b3c6a2bf943d1a302f9fc9e7ce08e0f23 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:1fc26bd5c11bbb77cb4d0692e816229a7a76ed58cda9adfad3f5227174e94cea -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:5cf1f92d6f151185f90cc4740ea8e28c81b7c68c3f29e3fd7e041e2d1da8dfc6 -->

In `src/services.js`, set the verified `phone`, numeric `bookingFee` in rupees, `upiId`, and `upiName` for each service. Use that service's own account details. Phone and payment options remain unavailable until their respective details are configured. The QR code and UPI link are generated from the selected service and customer name; payment apps may handle the note differently. Test each account and payment app before accepting payments.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:35bfa06a112d833dd95d1365073a516a84cfaa871d4b7fe722ae76665ec2acdb -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:6fc045bb1938ce515ee498a792de80c0a3f073c5eb89c1e02658162d0dce69c1 -->

Set the verified shop phone and working hours in the `electricalShop` entry in `src/services.js`. The shop’s Call button requires a phone number. The shop does not offer online booking.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

To use your own payment QR, add an image to `src/qr-images/` named `fabrication`, `electrical`, or `technology` with a `.png`, `.jpg`, `.jpeg`, or `.webp` extension (for example `technology.png`). Use only one file per service. Replace that file whenever you want to change the QR, then rebuild and publish the site. Remove it to restore the generated QR. Payment details in `src/services.js` are still required. Scan each image before publishing to verify its recipient and amount match the service's configured UPI details and booking charge. An image QR may not include the customer name or booking charge; the generated UPI button continues to include them.

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:7ed95cf9ce84d807e08021d07aaecc5d4defac7a16c2796f5498a38668acaad2 -->

To add your own service photos, replace the images in `public/images/`, or add new files there and set each service's `image` in `src/services.js` to its path, for example `'/images/fabrication.jpg'`. Leave `image` empty to show the card without a photo. Landscape images work best; they are cropped to fit the card.

The temporary photos are from Unsplash: [fabrication by Christopher Burns](https://unsplash.com/photos/person-holding-tool-during-daytime-8KfCR12oeUM), [electrical by Emmanuel Ikwuegbu](https://unsplash.com/photos/electrician-installing-wiring-with-yellow-hardhat-_2AlIm-F6pw), and [technology by Clint Bustrillos](https://unsplash.com/photos/man-repairing-android-smartphone-K7OUs6y_cm8).

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

## Run

```sh
npm ci
npm run dev
```

Run `npm test` for the payment checks and `npm run build` to build the site.
