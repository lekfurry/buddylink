import { useState } from "react";
const [newMessage, setNewMessage] = useState("");
const sendMessage = () => {
  if (!newMessage.trim()) return;

  setMessages((prev) => ({
    ...prev,
    [selectedUser]: [
      ...(prev[selectedUser] || []),
      { fromMe: true, text: newMessage }
    ]
  }));

  setNewMessage("");
};

const [messages, setMessages] = useState({
  Carlos: [
    { fromMe: false, text: "E aí!" },
    { fromMe: true, text: "Tudo certo 😎" },
  ],
  Ana: [],
  Bruno: [],
});

export default function HomePage() {
  const [selectedContact, setSelectedContact] = useState<string | null>(null);

  return (
    <div className="h-screen bg-gradient-to-br from-sky-400 via-blue-500 to-emerald-400 p-6">
      {/* Janela do Messenger */}
      <div className="w-full max-w-6xl h-full mx-auto bg-white/60 backdrop-blur-xl rounded-xl shadow-2xl border border-blue-300 overflow-hidden flex">
        {/* SIDEBAR CONTATOS */}
        <div className="w-72 bg-gradient-to-b from-blue-200 to-blue-300 border-r border-blue-400 flex flex-col">
          {/* Cabeçalho usuário */}
          <div className="p-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold shadow">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-white/30"></div>
              <div>
                <p>Lekfurry</p>
                <span className="text-xs text-green-200">Online</span>
              </div>
            </div>
          </div>

          {/* Lista de contatos */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <Contact name="Ana" status="online" onClick={setSelectedContact} />
            <Contact name="Carlos" status="away" onClick={setSelectedContact} />
            <Contact
              name="Julia"
              status="offline"
              onClick={setSelectedContact}
            />
            <Contact
              name="Pedro"
              status="online"
              onClick={setSelectedContact}
            />
          </div>
        </div>

        {/* ÁREA DO CHAT */}
        <div className="flex-1 flex flex-col">
          {/* Header chat */}
          <div className="h-16 bg-gradient-to-r from-blue-500 to-emerald-400 text-white flex items-center px-6 font-bold shadow">
            {selectedContact
              ? `Chat with ${selectedContact}`
              : "Select a contact to start chatting 💬"}
          </div>

          {/* Área vazia */}
          <div className="flex-1 p-4 overflow-y-auto bg-[#dfe9f5]">
            {(messages[selectedUser] || []).map((msg, i) => (
              <div
                key={i}
                className={`mb-2 flex ${msg.fromMe ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`px-3 py-2 rounded-lg text-sm max-w-[70%] ${
                    msg.fromMe
                      ? "bg-blue-500 text-white"
                      : "bg-white border"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="flex-1 flex items-center justify-center text-slate-500">
            {selectedContact
              ? `This is the beginning of your chat with ${selectedContact}`
              : "Your conversations will appear here"}
          </div>
        </div>
      </div>
    </div>
  );
}

function Contact({
  name,
  status,
  onClick,
}: {
  name: string;
  status: string;
  onClick: (name: string) => void;
}) {
  const colors = {
    online: "bg-green-400",
    away: "bg-yellow-400",
    offline: "bg-gray-400",
  };

  return (
    <div
      onClick={() => onClick(name)}
      className="flex items-center gap-3 p-2 rounded hover:bg-white/40 cursor-pointer transition"
    >
      <div
        className={`w-3 h-3 rounded-full ${colors[status as keyof typeof colors]}`}
      ></div>
      <span className="font-semibold text-blue-900">{name}</span>
      <div className="p-3 border-t bg-white flex gap-2">
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type a message..."
          className="flex-1 border rounded px-2 py-1 text-sm"
        />
        <button
          onClick={sendMessage}
          className="bg-blue-500 text-white px-4 rounded"
        >
          Send
        </button>
      </div>
  );
}
