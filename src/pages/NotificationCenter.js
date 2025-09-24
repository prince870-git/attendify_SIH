import React, { useState, useEffect } from "react";
import { NotificationLog } from "../entities/NotificationLog";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Bell, MessageSquare, Mail } from "lucide-react";
import { format } from "date-fns";

// A simple component to represent the WhatsApp icon
const WhatsAppIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.433-9.89-9.889-9.89-5.452 0-9.887 4.434-9.889 9.891.001 2.23.652 4.395 1.849 6.22l-1.026 3.758 3.84-1.017z" />
    </svg>
);


export default function NotificationCenterPage() {
    const [notifications, setNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            setIsLoading(true);
            const data = await NotificationLog.list("-created_date", 50);
            setNotifications(data);
            setIsLoading(false);
        };
        fetchNotifications();
    }, []);

    const getIconForType = (type) => {
        switch(type) {
            case 'SMS': return <MessageSquare className="w-4 h-4" />;
            case 'Email': return <Mail className="w-4 h-4" />;
            case 'WhatsApp': return <WhatsAppIcon />;
            default: return <Bell className="w-4 h-4" />;
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        Notification Center
                    </h1>
                    <p className="text-slate-600 text-lg">
                        Log of all automated alerts sent from the system. 
                        <span className="block text-sm mt-1">Note: Actual WhatsApp message delivery requires backend integration. This log shows messages queued for sending.</span>
                    </p>
                </div>
                
                <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
                    <CardHeader>
                        <CardTitle>Sent Notifications</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {isLoading ? (
                                <p>Loading notifications...</p>
                            ) : notifications.length > 0 ? (
                                notifications.map(log => (
                                    <div key={log.id} className="border-b border-slate-200 pb-4 last:border-b-0">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-semibold text-slate-800">To: {log.student_name}</p>
                                                <p className="text-sm text-slate-600 mt-1">{log.message}</p>
                                            </div>
                                            <div className="text-right flex-shrink-0 ml-4">
                                                <Badge className="mb-2 flex items-center gap-1">
                                                    {getIconForType(log.type)} <span>{log.type}</span>
                                                </Badge>
                                                <p className="text-xs text-slate-500">{format(new Date(log.created_date), "MMM dd, yyyy 'at' hh:mm a")}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-slate-500 py-8">No notifications sent yet.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}