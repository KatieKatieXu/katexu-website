This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

### Portfolio access

Set `PORTFOLIO_PASSWORD` as a Secret environment variable for Production in the
Vercel project. Choose a randomly generated password of 20 to 256 characters.
Set it for Preview too if those builds should be accessible, and use a different
test password in `.env.local` for local development. Deploy after adding or
changing the variable. The site returns 503 if the variable is missing or invalid.
Changing the password expires the old sessions on the newly deployed build.

In a private browser window, verify that the homepage, `/katexu1004.pdf`,
and a case study URL require a password. After unlocking once, each should
work with the same session. External links retain their own access settings.

This gate applies to builds containing it. Use your hosting provider's access
controls for previously deployed URLs that are still reachable. Public GitHub
files and any separate copies have their own access controls.

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
