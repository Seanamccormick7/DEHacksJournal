# Trading Journal Setup

## Environment Variables

Create a `.env.local` file in the root of the trading-journal directory with the following variables:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Getting Supabase Credentials

1. Go to [Supabase](https://supabase.com) and create a new project
2. Once created, go to Settings > API
3. Copy the Project URL and paste it as `NEXT_PUBLIC_SUPABASE_URL`
4. Copy the `anon` public key and paste it as `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Running the Application

```bash
npm run dev
```

Then navigate to http://localhost:3000
