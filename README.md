# Scout Protocol Awards

Static GitHub Pages portal for password-protected diploma downloads.

This is not real security. It is enough for a simple event flow where each participant receives a secret code and uses it to open their diploma. If the GitHub repository is public, a technical user can still inspect the repository files.

## Folder structure

```txt
scout-protocol-awards/
├─ index.html
├─ codes.example.csv
├─ scripts/
│  └─ prepare-diplomas.js
├─ input/
│  └─ your source PDFs here
└─ diplomas/
   └─ generated hashed PDFs here
```

## Usage

1. Put the original diploma PDFs in `input/`.

Example:

```txt
input/tudor.pdf
input/diana.pdf
input/ana.pdf
```

2. Copy the example CSV:

```bash
cp codes.example.csv codes.csv
```

3. Edit `codes.csv`:

```csv
file,password
tudor.pdf,agent-734-kilo
diana.pdf,delta-192-vulpe
ana.pdf,scout-884-orion
```

4. Generate the public diploma files:

```bash
node scripts/prepare-diplomas.js
```

This copies each PDF from `input/` to `diplomas/` using the SHA-256 hash of the password as the filename.

Example:

```txt
diplomas/1f3870be274f6c49b3e31a0c6728957f....pdf
```

5. Commit only the public files:

```bash
git add index.html diplomas .nojekyll README.md scripts codes.example.csv .gitignore
 git commit -m "Add Scout Protocol Awards portal"
```

`codes.csv`, `generated-manifest.csv`, and `input/*.pdf` are ignored by git.

## GitHub Pages deployment

Create and push the repository:

```bash
gh repo create scout-protocol-awards --public --source=. --remote=origin --push
```

Then enable GitHub Pages:

```txt
GitHub repo → Settings → Pages → Deploy from branch → main → /root
```

The final URL will look like:

```txt
https://<your-github-username>.github.io/scout-protocol-awards/
```

Put that URL into the QR code.

## Password rules

Use non-obvious participant codes:

```txt
agent-734-kilo
delta-192-vulpe
scout-884-orion
```

Avoid simple values:

```txt
ana
maria
patrula-lupi
```

## Notes

- Password comparison is case-insensitive because the page lowercases the entered password before hashing.
- Leading and trailing spaces are ignored.
- The PDF is both downloaded and opened as a fallback.
- No build step, no dependencies, no backend.
