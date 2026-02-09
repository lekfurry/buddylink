import { cn } from "@/lib/utils";
import { User as UserIcon } from "lucide-react";

interface BuddyAvatarProps {
  username: string;
  status?: "online" | "offline" | "busy" | "away";
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export function BuddyAvatar({ username, status = "offline", className, size = "md" }: BuddyAvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
    xl: "w-24 h-24",
  };

  const statusGradient = {
    online: "linear-gradient(45deg, #00cc00, #aaffaa)",
    offline: "linear-gradient(45deg, #cc0000, #ffaaaa)",
    busy: "linear-gradient(45deg, #ffcc00, #ffffaa)",
    away: "linear-gradient(45deg, #ffcc00, #ffffaa)",
  };

  return (
    <div 
      className={cn(
        "p-1 bg-white rounded-lg border-2 transition-all duration-300 shadow-lg",
        className
      )}
      style={{
        borderImageSource: statusGradient[status],
        borderImageSlice: 1
      }}
    >
      <div 
        className={cn(
          "rounded-md bg-blue-100 flex items-center justify-center font-bold text-blue-600 shadow-inner overflow-hidden relative",
          sizeClasses[size]
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent pointer-events-none z-10" />
        <img 
          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`} 
          alt={username}
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
}
