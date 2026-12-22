# Sketchpad — Hosting & Installation Guide

Sketchpad is a Progressive Web App (PWA). You can install it on your desktop, laptop, tablet or phone and use it like a regular application.

## 1. Install on Desktop (Chrome / Edge)

1. Open your hosted Sketchpad URL in Chrome or Microsoft Edge.
2. Wait for the browser to recognize the app as installable.
3. Look for the **Install** icon in the address bar or an installation option in the browser menu.
4. Click Install and follow the instructions.

Once installed, Sketchpad can be launched from your desktop, Start menu or application launcher.

## 2. Install on Android

1. Open your Sketchpad URL in Chrome.
2. Tap the three-dot menu.
3. Select **Install app** or **Add to Home screen**, depending on the browser.
4. Follow the installation instructions.

You can then launch Sketchpad directly from your home screen.

## 3. Install on iPhone & iPad

Safari does not use Chrome-style automatic PWA installation prompts.

1. Open Sketchpad in Safari.
2. Tap the Share button.
3. Select **Add to Home Screen**.
4. Confirm by tapping Add.

Sketchpad will appear on your home screen.

## 4. Troubleshooting

**Can't find the Install option?**

- Make sure you're accessing the app through HTTPS.
- Check that `manifest.webmanifest` is accessible.
- Make sure the manifest references valid icons.
- Check that `sw.js` loads and registers successfully.
- Open the app's Help menu and use the **Install check** to identify missing requirements.

**Offline mode isn't working?**

- Open Sketchpad once while connected to the internet.
- Allow the service worker to install and activate.
- Reload the application and try again.

**Already installed but no Install button?**

Browsers generally hide installation options for apps that are already installed. Chrome may also delay showing installation prompts after you've dismissed them.

**Opening the HTML file directly doesn't work?**

Opening `index.html` using `file://` or a local preview is not equivalent to hosting the application. Use an HTTPS website to test PWA installation.

## 5. Link Preview Images

Once you've chosen your domain, update the `og:image` and `twitter:image` URLs in `index.html`.

Use the full HTTPS address of `og-image.png` so that social platforms can display the correct preview image when someone shares your Sketchpad link.

---

**That's it!** Host it once, install it on your devices and enjoy Sketchpad like a native application.
