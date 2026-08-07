# DoseGuard AI Health

You are an expert full-stack software engineer and UI/UX designer.

Your task is to redesign and upgrade my existing project called "DoseGuard" without breaking any existing functionality.

IMPORTANT RULES:
- Do NOT create a new project.
- Modify the existing codebase.
- Keep all current pages and features working.
- Preserve the project structure whenever possible.
- Do not remove existing functionality unless it is replaced with a better implementation.

==================================
PROJECT GOAL
==================================

DoseGuard is an AI-powered wearable healthcare platform that monitors patient health and provides intelligent dosage recommendations through an AI chatbot.

The website should look like a modern startup product similar to Apple, Stripe, Linear, Notion, or Vercel.

==================================
DESIGN REQUIREMENTS
==================================

Completely redesign the UI while keeping the same website purpose.

Use:

• Glassmorphism
• Soft shadows
• Smooth gradients
• Professional animations
• Responsive layout
• Modern typography
• Rounded cards
• Beautiful spacing
• Professional icons
• High quality illustrations
• Loading animations
• Hover animations
• Scroll animations
• Page transitions

Theme:
Dark Mode

Primary colors:
#2563EB
#7C3AED
#06B6D4

Background:
Very dark with subtle gradients.

==================================
PAGES
==================================

Redesign every page:

Home

Problem

Solution

Architecture

Dashboard

AI Chat

About

Contact

Navbar

Footer

Every section should have beautiful animations.

==================================
HOME PAGE
==================================

Create a premium landing page.

Hero section

Animated wearable device

AI healthcare illustration

Statistics

95% Accuracy

24/7 Monitoring

AI Decision Engine

Call-to-action buttons

Modern feature cards

Benefits section

Testimonials

FAQ

Footer

==================================
AI CHATBOT
==================================

THIS IS THE MOST IMPORTANT PART.

Remove OpenAI completely.

Replace every OpenAI implementation with Google Gemini.

Use the latest Google Generative AI SDK.

Environment variable:

GEMINI_API_KEY=YOUR_API_KEY

Backend should securely call Gemini.

Never expose API keys to frontend.

Chatbot requirements:

Professional chat interface

Typing animation

Auto scroll

Markdown support

Code formatting

Conversation history

Copy response button

Retry button

Clear chat button

Loading animation

Error handling

Suggested prompts

Fast responses

The chatbot must answer:

Healthcare questions

Medicine information

DoseGuard project questions

General AI questions

Professional explanations

The chatbot should NEVER crash.

Gracefully handle API failures.

==================================
LOGIN SYSTEM
==================================

Build a complete authentication system.

Use:

Node.js

Express

MongoDB

JWT Authentication

bcrypt password hashing

Create:

Login page

Signup page

Logout

Protected Dashboard

Remember Me

User profile

Session handling

Validation

Error messages

Success notifications

==================================
USER DATABASE
==================================

Create User Schema:

Full Name

Email

Password

Age

Gender

Weight

Height

Medical Conditions

Created At

Profile Photo

Hash passwords before saving.

==================================
DASHBOARD
==================================

Protected Dashboard after login.

Show:

Welcome message

User profile

Health summary

Recent chatbot conversations

Today's health tips

Medication reminders

Health statistics

AI recommendations

Beautiful charts

==================================
SAMPLE DATA
==================================

Seed the database with demo users.

Example:

User 1

Name:
John Smith

Email:
john@example.com

Password:
Password123

Age:
32

Gender:
Male

Weight:
74kg

Height:
178cm

Medical Condition:
Diabetes

----------------------------

User 2

Name:
Sarah Johnson

Email:
sarah@example.com

Password:
Password123

Age:
27

Gender:
Female

Weight:
60kg

Height:
165cm

Medical Condition:
Hypertension

Also create sample chatbot history.

==================================
BACKEND
==================================

Use proper architecture.

Controllers

Routes

Middleware

Models

Services

Utils

Validation

JWT middleware

Environment configuration

Error handling

==================================
SECURITY
==================================

Use:

Helmet

CORS

Rate limiting

Input validation

Password hashing

JWT

Sanitize inputs

Prevent API key exposure

==================================
PERFORMANCE
==================================

Lazy loading

Optimized images

Code splitting

Reusable components

Clean folder structure

==================================
RESPONSIVE
==================================

Perfect responsiveness for:

Desktop

Laptop

Tablet

Mobile

==================================
CODE QUALITY
==================================

Write production-quality code.

Remove duplicate code.

Refactor where necessary.

Follow best practices.

==================================
FINAL RESULT
==================================

The final project should feel like a real healthcare startup product.

Everything should work correctly.

The chatbot must use Google Gemini instead of OpenAI.

The login system must be fully functional.

The dashboard must be protected.

The UI must look premium.

Do not leave TODO comments.

Ensure there are no build errors.

Ensure both frontend and backend run successfully.

Finally, provide:
1. A summary of every file changed.
2. Commands required to install dependencies.
3. Environment variables needed.
4. Steps to run the application.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://doseguardai.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/29c7f20e-4415-48d8-b15c-8971b5c9d20c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
