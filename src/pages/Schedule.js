
import React, { useState, useEffect, useCallback } from "react";
import { Schedule } from "../entities/Schedule";
import { Class } from "../entities/Class";
import { User } from "../entities/User";
import { Student } from "../entities/Student"; // Added this import
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { CalendarDays, Clock, BookOpen, User as UserIcon, Plus, Trash2 } from "lucide-react";
import { format, addDays, subDays } from "date-fns";
import { toast } from "sonner";

// Admin View to manage schedules
function ScheduleAdminView({ classes }) {
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
    const [scheduleItems, setScheduleItems] = useState([{ time_from: '', time_to: '', subject: '', faculty_name: '' }]);
    const [existingScheduleId, setExistingScheduleId] = useState(null);

    const classData = classes.find(c => c.id === selectedClass);
    const sections = classData ? [...new Set(classes.filter(c => c.class_name === classData.class_name).map(c => c.section))].sort() : [];
    const subjects = classData?.subjects || [];

    const fetchSchedule = useCallback(async () => {
        if (!classData || !selectedSection || !date) {
            setScheduleItems([{ time_from: '', time_to: '', subject: '', faculty_name: '' }]);
            setExistingScheduleId(null);
            return;
        };
        const existing = await Schedule.filter({ 
            class_name: classData.class_name,
            section: selectedSection,
            date: date 
        });
        if (existing.length > 0) {
            setScheduleItems(existing[0].schedule_items);
            setExistingScheduleId(existing[0].id);
        } else {
            setScheduleItems([{ time_from: '', time_to: '', subject: '', faculty_name: '' }]);
            setExistingScheduleId(null);
        }
    }, [classData, selectedSection, date]);

    useEffect(() => {
        fetchSchedule();
    }, [fetchSchedule]);

    const handleItemChange = (index, field, value) => {
        const newItems = [...scheduleItems];
        newItems[index][field] = value;
        setScheduleItems(newItems);
    };

    const addItem = () => {
        setScheduleItems([...scheduleItems, { time_from: '', time_to: '', subject: '', faculty_name: '' }]);
    };

    const removeItem = (index) => {
        const newItems = scheduleItems.filter((_, i) => i !== index);
        setScheduleItems(newItems);
    };

    const handleSave = async () => {
        if (!classData || !selectedSection) {
            toast.error("Please select a class and section.");
            return;
        }

        const payload = {
            class_name: classData.class_name,
            section: selectedSection,
            date,
            schedule_items: scheduleItems
        };

        try {
            if (existingScheduleId) {
                await Schedule.update(existingScheduleId, payload);
            } else {
                await Schedule.create(payload);
            }
            toast.success("Schedule saved successfully!");
            fetchSchedule();
        } catch(error) {
            toast.error("Failed to save schedule.");
            console.error(error);
        }
    };

    return (
        <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
            <CardHeader><CardTitle>Manage Class Schedules</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                    <Select onValueChange={setSelectedClass} value={selectedClass}>
                        <SelectTrigger><SelectValue placeholder="Select Class" /></SelectTrigger>
                        <SelectContent>{[...new Map(classes.map(item => [item['class_name'], item])).values()].map(c => <SelectItem key={c.id} value={c.id}>{c.class_name}</SelectItem>)}</SelectContent>
                    </Select>
                     <Select onValueChange={setSelectedSection} value={selectedSection} disabled={!selectedClass}>
                        <SelectTrigger><SelectValue placeholder="Select Section" /></SelectTrigger>
                        <SelectContent>{sections.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                    <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
                </div>
                
                <div className="space-y-3">
                    {scheduleItems.map((item, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center p-2 border rounded-lg">
                           <Input type="time" value={item.time_from} onChange={e => handleItemChange(index, 'time_from', e.target.value)} />
                           <Input type="time" value={item.time_to} onChange={e => handleItemChange(index, 'time_to', e.target.value)} />
                           <Select onValueChange={val => handleItemChange(index, 'subject', val)} value={item.subject}>
                               <SelectTrigger><SelectValue placeholder="Select Subject" /></SelectTrigger>
                               <SelectContent>{subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                           </Select>
                           <Input placeholder="Faculty Name" value={item.faculty_name} onChange={e => handleItemChange(index, 'faculty_name', e.target.value)} />
                           <Button variant="ghost" size="icon" onClick={() => removeItem(index)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                        </div>
                    ))}
                </div>
                
                <div className="flex justify-between">
                    <Button variant="outline" onClick={addItem}><Plus className="w-4 h-4 mr-2" />Add Slot</Button>
                    <Button onClick={handleSave}>Save Schedule</Button>
                </div>
            </CardContent>
        </Card>
    );
}

// Student View to see schedules
function ScheduleStudentView({ studentData }) {
    const [schedules, setSchedules] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());

    useEffect(() => {
        const fetchSchedule = async () => {
            if (!studentData) return;
            const dateStr = format(currentDate, "yyyy-MM-dd");
            const data = await Schedule.filter({ 
                class_name: studentData.class_name,
                section: studentData.section,
                date: dateStr
            });
            setSchedules(data);
        };
        fetchSchedule();
    }, [studentData, currentDate]);

    const changeDate = (offset) => {
        setCurrentDate(prev => offset > 0 ? addDays(prev, offset) : subDays(prev, Math.abs(offset)));
    }

    return (
        <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
            <CardHeader className="flex flex-row justify-between items-center">
                <CardTitle>Your Schedule for {format(currentDate, "MMMM dd, yyyy")}</CardTitle>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => changeDate(-1)}>Previous Day</Button>
                    <Button variant="outline" onClick={() => changeDate(1)}>Next Day</Button>
                </div>
            </CardHeader>
            <CardContent>
                {schedules.length > 0 && schedules[0].schedule_items.length > 0 ? (
                    <div className="space-y-4">
                        {schedules[0].schedule_items.sort((a,b) => a.time_from.localeCompare(b.time_from)).map((item, index) => (
                           <div key={index} className="p-4 bg-slate-50 rounded-lg grid grid-cols-3 gap-4 items-center">
                               <div className="flex items-center gap-2 text-slate-700 font-semibold"><Clock className="w-4 h-4"/>{item.time_from} - {item.time_to}</div>
                               <div className="flex items-center gap-2 text-slate-800 font-bold"><BookOpen className="w-4 h-4 text-blue-500"/>{item.subject}</div>
                               <div className="flex items-center gap-2 text-slate-600"><UserIcon className="w-4 h-4"/>{item.faculty_name}</div>
                           </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center py-8 text-slate-500">No schedule posted for this day.</p>
                )}
            </CardContent>
        </Card>
    )
}

export default function SchedulePage() {
    const [userRole, setUserRole] = useState(null);
    const [studentData, setStudentData] = useState(null);
    const [classes, setClasses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        const init = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                setUserRole(user.role);
                if (user.role === 'admin') {
                    const classData = await Class.list();
                    setClasses(classData);
                } else { // user role
                    const sData = await Student.filter({ email: user.email });
                    if(sData.length > 0) setStudentData(sData[0]);
                }
            } catch(e) {
                console.error(e);
                setUserRole('guest');
            }
            setIsLoading(false);
        };
        init();
    }, []);

    if(isLoading) return <div className="p-8">Loading...</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        <CalendarDays className="inline-block w-10 h-10 mr-2" />
                        Class Schedule
                    </h1>
                </div>
                {userRole === 'admin' ? <ScheduleAdminView classes={classes} /> : <ScheduleStudentView studentData={studentData} />}
            </div>
        </div>
    );
}
