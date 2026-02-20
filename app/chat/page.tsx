"use client";

import { useState } from "react";

interface Usage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cost: string;
}

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string }[]>(
    [],
  );
  const [totalUsage, setTotalUsage] = useState<Usage>({
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
    cost: "0.000000",
  });

  const sendMessage = async () => {
    if (!input) return;

    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: input }),
    });

    const data = await res.json();

    if (data.error) {
      setMessages([...newMessages, { role: "assistant", content: `Error: ${data.error}` }]);
      return;
    }

    setMessages([...newMessages, { role: "assistant", content: data.reply }]);

    // Update cumulative usage
    if (data.usage) {
      setTotalUsage((prev) => ({
        promptTokens: prev.promptTokens + data.usage.promptTokens,
        completionTokens: prev.completionTokens + data.usage.completionTokens,
        totalTokens: prev.totalTokens + data.usage.totalTokens,
        cost: (parseFloat(prev.cost) + parseFloat(data.usage.cost)).toFixed(6),
      }));
    }

    setInput("");
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Cost Tracker */}
      <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
        <div className="font-semibold text-green-800">💰 Session Usage</div>
        <div className="text-green-700">
          Tokens: {totalUsage.totalTokens.toLocaleString()} | Cost: ${totalUsage.cost}
        </div>
        <div className="text-green-600 text-xs">
          Remaining (est.): ${(5 - parseFloat(totalUsage.cost)).toFixed(4)} of $5.00
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`p-3 rounded-lg ${
              msg.role === "user" ? "bg-blue-100 text-right" : "bg-gray-200"
            }`}
          >
            {msg.content}
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="border p-2 flex-1 rounded"
          placeholder="Ask something..."
        />
        <button
          onClick={sendMessage}
          className="bg-black text-white px-4 rounded"
        >
          Send
        </button>
      </div>
    </div>
  );
}
