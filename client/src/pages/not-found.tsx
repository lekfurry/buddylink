import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <Card className="w-full max-w-md glass-panel border-0 shadow-2xl">
        <CardContent className="pt-6 pb-8 px-8 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="h-10 w-10 text-red-500" />
          </div>

          <h1 className="text-4xl font-display font-bold text-slate-800 mb-2">404</h1>
          <p className="text-xl font-medium text-slate-600 mb-6">
            Oops! This page went offline.
          </p>
          <p className="text-slate-500 mb-8 leading-relaxed">
            The page you're looking for doesn't exist or has been moved. Let's get you back to your buddies.
          </p>

          <Link href="/" className="w-full">
            <Button className="w-full h-12 rounded-xl text-base font-semibold bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-500/20">
              Return Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
