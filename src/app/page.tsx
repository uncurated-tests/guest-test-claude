"use client";

import { useEffect, useState, useTransition } from "react";

interface Message {
  name: string;
  message: string;
  createdAt: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    fetch("/api/messages")
      .then((res) => res.json())
      .then(setMessages)
      .catch(() => {});
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    startTransition(async () => {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message }),
      });
      if (res.ok) {
        const updated = await res.json();
        setMessages(updated);
        setMessage("");
      }
    });
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8 text-center">Guestbook</h1>

      <form onSubmit={handleSubmit} className="mb-10 space-y-4">
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          required
          className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-blue-500 focus:outline-none"
        />
        <textarea
          placeholder="Leave a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={500}
          required
          rows={3}
          className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-blue-500 focus:outline-none resize-none"
        />
        <button
          type="submit"
          disabled={isPending}
          className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 font-medium transition-colors"
        >
          {isPending ? "Signing..." : "Sign Guestbook"}
        </button>
      </form>

      <div className="space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className="p-4 rounded-lg bg-gray-800/50 border border-gray-800">
            <div className="flex justify-between items-baseline mb-1">
              <span className="font-semibold text-blue-400">{msg.name}</span>
              <span className="text-xs text-gray-500">
                {new Date(msg.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
            <p className="text-gray-300">{msg.message}</p>
          </div>
        ))}
        {messages.length === 0 && (
          <p className="text-center text-gray-500">No messages yet. Be the first to sign!</p>
        )}
      </div>
    </main>
  );
}
