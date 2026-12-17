# Bluecoller

India's digital workforce passport and hiring network: workers, employers, training institutes and
partners on one platform. Built with Next.js and Supabase.

## Run locally

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and keys
npm run dev                  # http://localhost:3000
```

Production build: `npm run build && npm start`.

## Forked this repository? Keep it up to date

The original repository is [MirageTHE69/bluecollar](https://github.com/MirageTHE69/bluecollar).
Pick any one of these:

1. **One click on GitHub:** open your fork and click **Sync fork → Update branch**.
2. **Automatic, daily:** in your fork, open the **Actions** tab and enable workflows. The
   *Sync fork with upstream* workflow then merges new changes every day at 06:00 IST. You can also run
   it by hand from the Actions tab.
3. **From the command line:**

   ```bash
   git remote add upstream https://github.com/MirageTHE69/bluecollar.git   # once
   git fetch upstream
   git checkout main
   git merge upstream/main
   git push origin main
   ```

If you changed the same files, Git will ask you to resolve conflicts before the update completes.

## Contributing back

Make your change on a branch in your fork, push it, and open a pull request against
`MirageTHE69/bluecollar:main`.
