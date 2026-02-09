import { useState } from "react";
import { useLogin, useRegister, useUser } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { Loader2, MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";

export default function AuthPage() {
  const { data: user } = useUser();
  const [, setLocation] = useLocation();

  if (user) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-400 via-blue-500 to-emerald-400">
      <div className="w-96 rounded-xl overflow-hidden shadow-2xl border border-blue-300 bg-white/70 backdrop-blur-x1">
        {/* Barra estilo janela */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 py-2 font-semibold">
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-400 shadow-inner"></span>
            BuddyLink Messenger
          </span>
        </div>

        <div className="p-6">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 h-9">
              <TabsTrigger
                value="login"
                className="text-xs bg-gradient-to-b from-blue-300 to-blue-500 text-white shadow-inner border border-blue-600 rounded-sm"
              >
                Sign In
              </TabsTrigger>

              <TabsTrigger
                value="register"
                className="text-xs bg-gradient-to-b from-blue-300 to-blue-500 text-white shadow-inner border border-blue-600 rounded-sm"
              >
                Join Now
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <AuthForm mode="login" />
            </TabsContent>

            <TabsContent value="register">
              <AuthForm mode="register" />
            </TabsContent>
          </Tabs>

          <p className="text-center text-slate-400 text-[10px] mt-4 uppercase tracking-widest">
            BuddyLink Messenger © 2026
          </p>
        </div>
      </div>
    </div>
  );
}

function AuthForm({ mode }: { mode: "login" | "register" }) {
  const login = useLogin();
  const register = useRegister();
  const isLogin = mode === "login";

  const form = useForm<z.infer<typeof insertUserSchema>>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = (values: z.infer<typeof insertUserSchema>) => {
    if (isLogin) {
      login.mutate(values);
    } else {
      register.mutate(values);
    }
  };

  const isPending = login.isPending || register.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem className="space-y-1">
              <FormLabel className="text-xs">Username</FormLabel>
              <FormControl>
                <Input
                  placeholder="Nickname"
                  className="h-8 text-sm rounded-sm"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-[10px]" />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem className="space-y-1">
              <FormLabel className="text-xs">Password</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="••••••••"
                  className="h-8 text-sm rounded-md border border-blue-300 focus-visible:ring-2 focus-visible:ring-blue-400"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-[10px]" />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={isPending}
          className="w-full h-9 bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white font-bold rounded-md mt-2 shadow-md transition-all"
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isLogin ? (
            "Sign In"
          ) : (
            "Create Account"
          )}
        </Button>
      </form>
    </Form>
  );
}
