# **App Name**: CodePi Verifier

## Core Features:

- Code Generation from Google Sheets: Fetches the activation code from the linked Google Sheets document via the Google Sheets API.
- Code Verification: Verifies the user-submitted code against the code fetched from Google Sheets to activate the Pi device.
- Speech-to-Text Conversion: Converts spoken questions into text for processing.
- Question Handling: Uses OpenAI to converse and provide answers to a maximum of 3 questions.
- Text-to-Speech Conversion: Converts the OpenAI-generated text response back into spoken words.
- Interactive Conversation Management: Handles the turn-taking aspect of a short question/answer interaction.  LLM is given access to a tool to track how many questions have been asked in a session, and ensure the 3-question limit is enforced.

## Style Guidelines:

- Primary color: Deep electric blue (#6699FF), suggestive of computer code and electrical signals.
- Background color: Very light grayish-blue (#F0F4FF). Same hue as the primary, for a calm look with good contrast.
- Accent color: Vivid purple (#D24DFF). Provides high contrast to highlight interactive elements and notifications.
- Headline font: 'Space Grotesk', sans-serif, for a modern, slightly techy look.
- Body font: 'Inter', sans-serif, for comfortable readability during longer interactions.
- Code font: 'Source Code Pro' for displaying the extracted code.
- Use simple, clear icons that represent actions (e.g., microphone, speaker, question mark).
- Subtle animations when the code is verified or a response is generated, providing smooth transitions and feedback.