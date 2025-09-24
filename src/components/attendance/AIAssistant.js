import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Bot, Send, X } from "lucide-react";
import { simpleAI } from "../../lib/simpleAI";
import MessageBubble from "../chat/MessageBubble";
import { toast } from "sonner";

const QUICK_QUERIES = [
    "Summarize today's attendance.",
    "Who has the lowest attendance this month?",
    "Show me the attendance trend for this week.",
    "Are there any students with perfect attendance?"
];

export default function AIAssistant({ students, selectedClass, selectedSubject, onClose }) {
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
                    content: 'Hello! I am your AI attendance assistant. How can I help you today?',
                    tool_calls: []
                };
                setMessages([initialMessage]);
                setConversation({ id: 'simple-ai' }); // Simple conversation ID
            } catch (error) {
                console.error("Error initializing conversation", error);
                toast.error("Failed to start AI Assistant.");
            }
        };
        initializeConversation();
    }, []);

    // Remove the subscription effect since we're using simple AI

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
            const context = {
                students: students,
                selectedClass: selectedClass,
                selectedSubject: selectedSubject
            };
            
            const response = await simpleAI.processMessage(messageContent, context);
            setMessages(prev => [...prev, response]);
        } catch (error) {
            console.error("Error processing message", error);
            toast.error("Could not process your message.");
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed right-4 top-20 bottom-4 w-96 z-40 flex flex-col"
        >
            <Card className="bg-white shadow-2xl h-full flex flex-col">
                <CardHeader className="bg-slate-800 text-white flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Bot className="w-5 h-5" />
                        AI Attendance Assistant
                    </CardTitle>
                    <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/20">
                        <X className="w-4 h-4" />
                    </Button>
                </CardHeader>
                <CardContent className="p-4 flex-1 overflow-y-auto space-y-4 bg-slate-50">
                    {messages.map((msg, index) => (
                        <MessageBubble key={index} message={msg} />
                    ))}
                    <div ref={messagesEndRef} />
                </CardContent>
                <div className="p-4 border-t bg-white">
                    <div className="flex flex-wrap gap-1 mb-2">
                        {QUICK_QUERIES.map(q => (
                            <Button key={q} size="sm" variant="outline" className="text-xs h-7" onClick={() => handleSendMessage(q)}>
                                {q}
                            </Button>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <Input
                            placeholder="Ask about attendance..."
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            disabled={isLoading}
                        />
                        <Button onClick={() => handleSendMessage()} disabled={isLoading || !userInput.trim()} className="bg-indigo-600 hover:bg-indigo-700">
                            <Send className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}