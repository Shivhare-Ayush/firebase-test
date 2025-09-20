"use client";

import * as React from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, KeyRound, Loader2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const FormSchema = z.object({
  code: z.string().length(6, { message: "Code must be 6 characters." }),
});

type VerificationStatus = "idle" | "verifying" | "verified" | "error";

const CORRECT_CODE = "123456";

type CodeVerifierProps = {
  onVerified: () => void;
};

export default function CodeVerifier({ onVerified }: CodeVerifierProps) {
  const [status, setStatus] = React.useState<VerificationStatus>("idle");
  const circuitImage = PlaceHolderImages.find((img) => img.id === "circuit-board");

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      code: "",
    },
  });

  function onSubmit(data: z.infer<typeof FormSchema>) {
    setStatus("verifying");
    // Simulate API call
    setTimeout(() => {
      if (data.code === CORRECT_CODE) {
        setStatus("verified");
        onVerified();
      } else {
        setStatus("error");
        form.setError("code", { type: "manual", message: "Invalid activation code." });
      }
    }, 1500);
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <KeyRound className="text-primary" />
          Activate Device
        </CardTitle>
        <CardDescription>Enter the 6-digit code to continue.</CardDescription>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          {status === "verified" ? (
            <motion.div
              key="verified"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center justify-center space-y-4 rounded-lg bg-primary/10 p-8 text-center"
            >
              <CheckCircle className="mb-4 h-16 w-16 text-green-500" />
              <h3 className="font-headline text-xl font-semibold text-green-600">Device Activated!</h3>
              <p className="mt-2 text-muted-foreground">You can now use the Q&A assistant.</p>
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {circuitImage && (
                <div className="relative mb-6 h-40 w-full overflow-hidden rounded-md">
                  <Image
                    src={circuitImage.imageUrl}
                    alt={circuitImage.description}
                    data-ai-hint={circuitImage.imageHint}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Activation Code</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="______"
                            {...field}
                            className="font-code text-center text-lg tracking-[0.5em]"
                            disabled={status === "verifying"}
                            onChange={(e) => {
                              field.onChange(e);
                              if (status === "error") setStatus("idle");
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={status === "verifying"}>
                    {status === "verifying" ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Activate"
                    )}
                  </Button>
                </form>
              </Form>
              {status === "error" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-center justify-center gap-2 text-sm text-destructive"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Invalid activation code. Please try again.</span>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
