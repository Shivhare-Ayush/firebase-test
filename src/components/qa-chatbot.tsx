"use client";

import * as React from "react";
import { Send, Mic, Volume2, User, Bot, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { askQuestion } from "@/app/actions";

type Message = {
  role: "user" | "assistant" | "loading";
  content: string;
};
type ConversationHistory = {
  role: "user" | "assistant";
  content: string;
};

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
}
declare var SpeechRecognition: { new (): SpeechRecognition };
declare var webkitSpeechRecognition: { new (): SpeechRecognition };

export default function QAChatbot({ disabled }: { disabled: boolean }) {
  const [messages, setMessages] = React.useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm your Pi assistant. Once you activate your device, you can ask me up to 3 questions.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [isThinking, setIsThinking] = React.useState(false);
  const [isListening, setIsListening] = React.useState(false);
  const [isLimitReached, setIsLimitReached] = React.useState(false);

  const recognitionRef = React.useRef<SpeechRecognition | null>(null);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (disabled && messages.length === 1) return;
    if (!disabled && messages.length === 1) {
      setMessages([{ role: "assistant", content: "Device activated! How can I help you? You can ask up to 3 questions." }]);
    }
  }, [disabled, messages.length]);

  React.useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector("div[data-radix-scroll-area-viewport]");
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);
  
  const questionCount = React.useMemo(() => {
    return messages.filter((m) => m.role === 'user').length;
  }, [messages]);

  const processSubmit = React.useCallback(async (text: string) => {
    if (!text.trim() || isThinking || isLimitReached) return;

    const newUserMessage: Message = { role: "user", content: text };
    const loadingMessage: Message = { role: "loading", content: "" };
    setMessages((prev) => [...prev, newUserMessage, loadingMessage]);
    setInput("");
    setIsThinking(true);

    const conversationHistory: ConversationHistory[] = [...messages, newUserMessage].filter(
      (msg): msg is ConversationHistory => msg.role === "user" || msg.role === "assistant"
    );

    try {
      const result = await askQuestion({
        question: text,
        conversationHistory: conversationHistory.slice(1), // remove initial message
        questionCount
      });
      const assistantMessage: Message = { role: "assistant", content: result.answer };
      setMessages((prev) => [...prev.slice(0, -1), assistantMessage]);
      if (result.isQuestionLimitReached) setIsLimitReached(true);
    } catch (error) {
      console.error("Error asking question:", error);
      const errorMessage: Message = { role: "assistant", content: "Sorry, I encountered an error. Please try again." };
      setMessages((prev) => [...prev.slice(0, -1), errorMessage]);
    } finally {
      setIsThinking(false);
    }
  }, [isLimitReached, isThinking, messages, questionCount]);

  React.useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognitionAPI) {
      const recognitionInstance = new SpeechRecognitionAPI();
      recognitionInstance.continuous = false;
      recognitionInstance.lang = "en-US";
      recognitionInstance.interimResults = true;
      recognitionInstance.maxAlternatives = 1;

      recognitionInstance.onresult = (event) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = 0; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        setInput(finalTranscript + interimTranscript);
        
        if (finalTranscript) {
          processSubmit(finalTranscript.trim());
        }
      };

      recognitionInstance.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognitionInstance;
    }
  }, [processSubmit]);

  const handleMicClick = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setInput("");
      recognitionRef.current.start();
      setIsListening(true);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    processSubmit(input);
  }

  const handleSpeak = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const isChatDisabled = disabled || isLimitReached;

  return (
    <Card className={cn("w-full h-full flex flex-col transition-opacity", disabled && "opacity-50 pointer-events-none")}>
      <CardHeader>
        <CardTitle className="font-headline">Q&A Assistant</CardTitle>
        <CardDescription>Ask me anything about your device.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-h-0">
        <ScrollArea className="flex-1 pr-4 -mr-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={cn("flex items-start gap-3", message.role === "user" && "justify-end")}
              >
                {message.role !== "user" && <Avatar className="h-8 w-8"><AvatarFallback><Bot size={20} /></AvatarFallback></Avatar>}
                {message.role === "loading" ? (
                  <div className="flex items-center space-x-2 rounded-lg bg-muted p-3">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Thinking...</span>
                  </div>
                ) : (
                  <div className={cn("max-w-[80%] rounded-lg p-3", message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted")}>
                    <p className="text-sm">{message.content}</p>
                  </div>
                )}
                {message.role === "assistant" && (
                  <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleSpeak(message.content)}><Volume2 className="h-4 w-4" /></Button></TooltipTrigger><TooltipContent><p>Read aloud</p></TooltipContent></Tooltip></TooltipProvider>
                )}
                {message.role === "user" && <Avatar className="h-8 w-8"><AvatarFallback><User size={20} /></AvatarFallback></Avatar>}
              </motion.div>
            ))}
          </div>
        </ScrollArea>
        <div className="mt-4 border-t pt-4">
          {isLimitReached ? (
            <div className="rounded-lg bg-muted p-2 text-center text-sm text-muted-foreground">You have reached the 3-question limit.</div>
          ) : (
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={isListening ? "Listening..." : "Type your question..."} disabled={isChatDisabled || isThinking} className="flex-1" />
              <TooltipProvider><Tooltip><TooltipTrigger asChild><Button type="button" size="icon" variant="ghost" onClick={handleMicClick} disabled={isChatDisabled || isThinking}><Mic className={cn("h-5 w-5", isListening && "animate-pulse text-destructive")} /></Button></TooltipTrigger><TooltipContent><p>Ask with voice</p></TooltipContent></Tooltip></TooltipProvider>
              <Button type="submit" size="icon" disabled={isChatDisabled || isThinking || !input.trim()}><Send className="h-5 w-5" /></Button>
            </form>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
