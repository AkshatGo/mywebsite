# mywebsite

A simple static website with no build step.

## Structure

```
mywebsite/
├── index.html   # main page
├── style.css    # styles
└── README.md
```

## View locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deploy

Any static host works. For GitHub Pages:

1. Go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to `Deploy from a branch`.
3. Choose the `main` branch and the `/ (root)` folder.

## License

MIT
