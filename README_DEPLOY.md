# How to Launch Your Live Website & API 🚀

Follow these steps to get a "Live Link" (URL) that works anywhere in the world.

## 1. Get Your Website Online (Frontend)
The easiest way is using **Vercel** or **Netlify**. It's free!

1.  **Create a GitHub Account**: Go to [github.com](https://github.com) and create an account.
2.  **Upload your project**: 
    *   Initialize a git repo: `git init`
    *   Push your code to GitHub.
3.  **Connect to Vercel**:
    *   Go to [vercel.com](https://vercel.com).
    *   Click "Add New" > "Project".
    *   Import your GitHub repository.
    *   **Click Deploy**.
4.  **Result**: You will get a link like `river-monitor.vercel.app`.

---

## 2. Get Your API Online (Backend)
Your backend needs to be online to send data to the website and the phone app.

1.  **Use Render.com**:
    *   Create a free account on [Render](https://render.com).
    *   Click "New" > "Web Service".
    *   Connect your GitHub repository.
    *   Select the `backend` folder as the root.
    *   **Build Command**: `npm install`
    *   **Start Command**: `node index.js`
2.  **Result**: You will get a live API link like `https://river-api.onrender.com`.

---

## 3. Connect the Two
Once you have your **Live API Link**, update the `fetch` URL in `src/app/components/MobileApp.tsx` (line 78) from `http://localhost:5000` to your new Render link.

---

## 4. Final APK
After your website and API are live, you can generate the final APK using Android Studio as explained before. This APK will now work **without being on the same Wi-Fi** because it will talk to your Live API!
