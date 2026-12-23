UNIVERSAL AI CREATOR STUDIO — PHASE 2A

What's new:
- Story & Script Writer now has five modes: Complete Story, YouTube Script,
  Anime Episode Script, Character Dialogues, and Continue My Story.
- Hindi, English, and Hinglish output.
- Short, Medium, and Detailed length options.
- Server-side Netlify Function calls Gemini. The API key is not stored in browser code.
- The other seven tools retain their prompt-preparation behavior.

IMPORTANT SETUP:
1. Upload/replace the project files in the root of your GitHub repository.
2. Add the new `netlify` folder and `netlify.toml` at the repository root.
3. In Netlify, open Site configuration / Environment variables.
4. Add a variable named GEMINI_API_KEY. Set its value to the API key privately.
   Never paste the key into GitHub files, chat messages, screenshots, or app.js.
5. Trigger a new deploy.
6. Test Story & Script Writer.

The API account and key setup should be handled by a parent/guardian if required
by the provider's age and account terms. Review current Gemini API terms and
usage limits before enabling the feature.

SECURITY NOTES:
- The function has a basic per-instance request limit and a 10,000-character input cap.
- Serverless in-memory limits are best-effort, not a complete abuse-prevention system.
- A public site can be used by visitors. Keep provider quotas restricted and monitor usage.
- Gemini free quotas, model availability, and terms can change.
- AI generation requires a working Gemini API key; the dashboard alone does not provide it.
