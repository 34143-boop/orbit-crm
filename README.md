# Orbit CRM

A lightweight, block-based relationship CRM. Orbit runs entirely in the browser; contacts, notes, and dashboard layout are stored in browser local storage.

## Run locally

Open `index.html` in a browser, or serve this folder with:

```sh
python3 -m http.server 8765
```

Then visit `http://localhost:8765`.

## Publish with GitHub Pages

The included GitHub Actions workflow deploys the site on pushes to `main`. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. After the first successful workflow run, the site will be available at `https://34143-boop.github.io/orbit-crm/`.
