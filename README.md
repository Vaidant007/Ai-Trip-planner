# Ai Voyage: AI Trip Planner

Plan a trip in seconds. Enter a destination, number of days, budget and travel group, and Ai Voyage generates a day-wise itinerary with hotel and restaurant suggestions.

**Live demo:** https://ai-trip-planner-h3ry.vercel.app

## Features

- Destination autocomplete
- AI-generated itineraries for 1 to 5 days
- Hotel recommendations with price and rating
- Restaurant recommendations with cuisine and signature dish
- Photos for destinations, hotels, restaurants and places
- Google Maps links for hotels, restaurants and places
- Google sign-in, with trips saved to Firestore

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, React Router |
| Styling | Tailwind CSS, shadcn/ui |
| AI | Google Gemini API |
| Place search | Geoapify |
| Photos | Wikipedia API |
| Auth | Google OAuth |
| Database | Firebase Firestore |
| Hosting | Vercel |

## Getting Started

### Prerequisites

- Node.js and npm
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)
- A [Geoapify](https://myprojects.geoapify.com/) API key
- A Google OAuth client ID
- A Firebase project with Firestore enabled

### Installation

```bash
git clone https://github.com/Vaidant007/Ai-Trip-planner.git
cd Ai-Trip-planner
npm install
```

### Environment variables

Create a `.env` file in the project root:

```
VITE_GOOGLE_GEMINI_AI_API_KEY=your_gemini_key
VITE_GEOAPIFY_KEY=your_geoapify_key
VITE_GOOGLE_AUTH_CLIENT_ID=your_oauth_client_id
```

Add your Firebase settings in `src/service/firebaseConfig`.

### Run

```bash
npm run dev
```

Open http://localhost:5173.

## How It Works

### 1. Destination search
The input calls the **Geoapify Autocomplete API** as the user types. Requests start at 3 characters, are **debounced** by 400 ms, and stale ones are cancelled with an `AbortController`.

### 2. Validation and sign-in
The app checks that all fields are filled and the trip is **1 to 5 days**. Users sign in with **Google OAuth** before generating a trip.

### 3. AI generation
The preferences are inserted into a prompt template and sent to **Google Gemini** in JSON mode. The response includes hotels, restaurants and a day-wise itinerary. If the day count is wrong, the app requests it once more.

### 4. Saving the trip
The selections, generated data and user email are stored as one document in the `AiTrips` collection in **Firestore**. React Router then opens `/view-trip/:tripId`.

### 5. Displaying results
A custom `useWikiImage` hook fetches photos from the **Wikipedia API**, tries fallback searches and caches results. Cards link to Google Maps.


## Author

**Vaidant Shrivastava**
[GitHub](https://github.com/Vaidant007) · [LinkedIn](https://linkedin.com/in/vaidant-shrivastava-264552297)

