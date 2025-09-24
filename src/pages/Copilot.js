import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Bot, Send, Book, FlaskConical, Code } from "lucide-react";
import { simpleAI } from "../lib/simpleAI";
import MessageBubble from "../components/chat/MessageBubble";
import { toast } from "sonner";

const QUICK_QUERIES = [
    "Explain Binary Search with an example.",
    "What is a Linked List?",
    "Show me Python code for a simple API.",
    "What are the principles of Object-Oriented Programming?",
];

export default function CopilotPage() {
    const [messages, setMessages] = useState([]);
    const [conversation, setConversation] = useState(null);
    const [userInput, setUserInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    useEffect(() => {
        const initializeConversation = async () => {
            try {
                const initialMessage = {
                    role: 'assistant',
                    content: 'Hello! I am your AI Copilot. Ask me anything about your subjects, from programming concepts to scientific theories. How can I help you learn today?',
                    tool_calls: []
                };
                setMessages([initialMessage]);
                setConversation({ id: 'simple-copilot' });
            } catch (error) {
                console.error("Error initializing copilot", error);
                toast.error("Failed to start AI Copilot.");
            }
        };
        initializeConversation();
    }, []);

    // Remove subscription effect for simple AI

    const handleSendMessage = async (query) => {
        const messageContent = query || userInput;
        if (!messageContent.trim() || isLoading) return;

        setIsLoading(true);
        setUserInput("");
        
        // Add user message to chat
        const userMessage = {
            role: 'user',
            content: messageContent,
            timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, userMessage]);
        
        try {
            const response = await simpleAI.processMessage(messageContent);
            setMessages(prev => [...prev, response]);
        } catch (error) {
            console.error("Error processing message", error);
            toast.error("Could not process your message.");
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-4">
            <div className="w-full max-w-4xl h-[90vh] flex flex-col">
                <div className="text-center mb-4">
                     <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                        <Bot className="inline-block w-10 h-10 mr-2" />
                        AI Study Copilot
                    </h1>
                    <p className="text-slate-600">Your personal AI tutor for doubt-solving and learning.</p>
                </div>
                <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0 h-full flex flex-col">
                    <CardContent className="p-4 flex-1 overflow-y-auto space-y-4">
                        {messages.map((msg, index) => (
                            <MessageBubble key={index} message={msg} />
                        ))}
                        <div ref={messagesEndRef} />
                    </CardContent>
                    <div className="p-4 border-t">
                         <div className="flex flex-wrap gap-2 mb-2">
                            {QUICK_QUERIES.map(q => (
                                <Button key={q} size="sm" variant="outline" className="text-xs" onClick={() => handleSendMessage(q)}>
                                    {q}
                                </Button>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <Input
                                placeholder="Ask a question..."
                                value={userInput}
                                onChange={(e) => setUserInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                disabled={isLoading}
                            />
                            <Button onClick={() => handleSendMessage()} disabled={isLoading || !userInput.trim()}>
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}