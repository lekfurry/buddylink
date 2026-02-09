import { useState, useRef, useEffect } from "react";
import { useUser, useLogout } from "@/hooks/use-auth";
import { useUsers, useMessages, useWebSocket } from "@/hooks/use-chat";
import { BuddyAvatar } from "@/components/buddy-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  LogOut, 
  Send, 
  Search, 
  MoreVertical, 
  Phone, 
  Video, 
  Smile, 
  Paperclip,
  MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Separator } from "@/components/ui/separator";

export default function ChatPage() {
  const { data: currentUser } = useUser();
  const { data: users = [] } = useUsers();
  const { mutate: logout } = useLogout();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  const contacts = users.filter(u => u.id !== currentUser?.id)
    .filter(u => u.username.toLowerCase().includes(searchQuery.toLowerCase()));
    
  const selectedUser = users.find(u => u.id === selectedUserId);

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden">
      {/* Blue Header Bar */}
      <header className="messenger-header">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          <span>BuddyLink</span>
        </div>
        <div className="ml-auto flex items-center gap-4 text-xs">
          <span>{currentUser?.username}</span>
          <button onClick={() => logout()} className="hover:underline">Sign Out</button>
        </div>
      </header>

      <div className="messenger-container">
        {/* Sidebar */}
        <div className="messenger-sidebar">
          <div className="p-3">
            <Input 
              placeholder="Search buddies..." 
              className="h-8 bg-white border-slate-300 text-xs rounded-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <ScrollArea className="flex-1">
            {contacts.map(user => (
              <div
                key={user.id}
                onClick={() => setSelectedUserId(user.id)}
                className={cn(
                  "messenger-contact",
                  selectedUserId === user.id && "active"
                )}
              >
                <BuddyAvatar username={user.username} status="online" size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold truncate">{user.username}</div>
                  <div className="text-[10px] text-slate-500 truncate">Available</div>
                </div>
              </div>
            ))}
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="messenger-chat-area">
          {selectedUserId && selectedUser ? (
            <>
              <div className="p-3 bg-white/50 border-b border-slate-200 flex items-center gap-3">
                <BuddyAvatar username={selectedUser.username} status="offline" size="md" />
                <span className="font-bold text-sm">{selectedUser.username}</span>
              </div>
              <ChatWindow currentUserId={currentUser!.id} otherUserId={selectedUserId} />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
              <MessageSquare className="w-16 h-16 opacity-20 mb-4" />
              <p>Select a buddy to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ChatWindow({ currentUserId, otherUserId }: { currentUserId: number, otherUserId: number }) {
  const { data: messages = [] } = useMessages(otherUserId);
  const { sendMessage } = useWebSocket();
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;
    sendMessage(inputValue, otherUserId);
    setInputValue("");
  };

  return (
    <>
      <ScrollArea className="flex-1 p-4" viewportRef={scrollRef}>
        <div className="flex flex-col">
          {messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                className="flex flex-col mb-4"
              >
                <div className="chat-message-header">
                  <span className="username">{isMe ? currentUser?.username : selectedUser.username}</span>
                  <span className="action">diz:</span>
                </div>
                <div
                  className={cn(
                    "messenger-bubble",
                    isMe ? "messenger-bubble-sent" : "messenger-bubble-received"
                  )}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      <div className="messenger-input-area">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input 
            className="flex-1 h-9 bg-white border-slate-300 text-sm rounded-sm"
            placeholder="Type a message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            autoFocus
          />
          <Button type="submit" size="sm" className="bg-[#0066cc] hover:bg-[#0052a3] h-9">
            Send
          </Button>
        </form>
      </div>
    </>
  );
}
