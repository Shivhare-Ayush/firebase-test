"use client";

import { useState } from 'react';
import CodeVerifier from '@/components/code-verifier';
import QAChatbot from '@/components/qa-chatbot';
import { Icons } from '@/components/icons';

export default function Home() {
  const [isVerified, setIsVerified] = useState(false);

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
      <header className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex items-center gap-3">
          <Icons.logo className="h-12 w-12 text-primary" />
          <h1 className="font-headline text-4xl font-bold tracking-tight md:text-5xl">
            CodePi Verifier
          </h1>
        </div>
        <p className="max-w-2xl text-muted-foreground">
          Enter your activation code to activate your Pi device. Once activated, you can ask up to 3 questions.
        </p>
      </header>

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="flex flex-col">
          <CodeVerifier onVerified={() => setIsVerified(true)} />
        </div>
        <div className="flex flex-col">
          <QAChatbot disabled={!isVerified} />
        </div>
      </div>

      <footer className="mt-12 text-center text-sm text-muted-foreground">
        <p>Powered by Next.js and Genkit AI</p>
      </footer>
    </main>
  );
}
