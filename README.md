# TSITools

A collection of useful tools for students of the [Technical School of Innovation](https://tsiauca.kg) in Bishkek.

## About

TSITools is a website built specifically for TSI students. It provides a variety of utilities designed to make student life a little less annoying, including:

* GPA Calculator
* AI Explanation Letter Generator
* Affirmations
* Various student-focused utilities and tools

The project started because I didn't like using Excel: TSI provided an Excel spreadsheet for GPA calculations, and while it worked perfectly fine, I wanted something simpler and easier to use. What began as a personal GPA calculator eventually turned into a larger collection of tools that any TSI student could benefit from.

After all, if you're already writing code, you might as well create something useful instead of yet another calculator that converts Celsius to Fahrenheit.

## Affiliation

TSITools is an independent project and is **not affiliated with [TSI](https://tsiauca.kg) or [AUCA](https://auca.kg)**.

The project was created by a student for students and is maintained separately from any official institution.

## Purpose

This project was not created for a class assignment, competition, or grade. Its sole purpose is to provide useful tools and services for students.

## Tech Stack

* **React** + **Vite**
* **React Router** (for navigation between pages)
* **HuggingFace Inference API** with Qwen3-8B (for excuse letter and formal email generation)
* Vercel (for deployment)

## Suggestions and Feedback

Ideas, feature requests, bug reports, and feedback are always welcome.

You can contact me through:

* Email: `aid4r@proton.me`
* The project's Telegram channel
* Links available on my [personal website](https://aidartheklutz.github.io)

## Author

My name is Aidar, and I am the creator of TSITools.

I am a student at TSI. This project is developed and maintained independently alongside my studies.

You can learn more about me through my [personal website](https://aidartheklutz.github.io) and my [Telegram-channel](https://t.me/theklutzcomm).

## Office to PDF conversion

DOCX and PPTX conversion uses ConvertAPI so the exported PDF preserves the
original Office layout. Add `VITE_CONVERTAPI_TOKEN` to the project environment
(and to Vercel project settings). The value is available on the ConvertAPI
authentication page. This Vite variable is included in the frontend bundle
and is therefore visible to site visitors. The ConvertAPI key identifier
(`KID`) is only needed for JWT authentication and is not used by this
browser-only setup.

The regular `npm run dev` command supports DOCX/PPTX conversion locally.
