import React, { useState, useEffect, useCallback } from "react";
import { StudentNote } from "@/entities/StudentNote";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, StickyNote } from "lucide-react";
import { format } from "date-fns";

export default function StudentNotes({ student }) {
    const [notes, setNotes] = useState([]);
    const [newNote, setNewNote] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    const fetchNotes = useCallback(async () => {
        if (student?.id) {
            setIsLoading(true);
            try {
                const studentNotes = await StudentNote.filter({ student_id: student.id }, "-created_date");
                setNotes(studentNotes);
            } catch (error) {
                console.error("Failed to fetch notes:", error);
            } finally {
                setIsLoading(false);
            }
        } else {
            setNotes([]);
            setIsLoading(false);
        }
    }, [student?.id]);

    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]);

    const handleAddNote = async () => {
        if (!newNote.trim() || !student?.id) return;
        await StudentNote.create({
            student_id: student.id,
            student_name: student.full_name,
            content: newNote
        });
        setNewNote("");
        fetchNotes();
    };

    return (
        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0 mt-8">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <StickyNote className="w-5 h-5 text-yellow-600" />
                    Faculty Notes
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Textarea
                            placeholder={`Add a note about ${student.full_name}...`}
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                        />
                        <Button onClick={handleAddNote}>
                            <Plus className="w-4 h-4 mr-2" /> Add Note
                        </Button>
                    </div>
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                        {isLoading ? <p>Loading notes...</p> :
                         notes.length > 0 ? (
                            notes.map(note => (
                                <div key={note.id} className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-r-lg">
                                    <p className="text-sm text-yellow-800">{note.content}</p>
                                    <p className="text-xs text-yellow-600 mt-2">
                                        By {note.created_by} on {format(new Date(note.created_date), "MMM dd, yyyy")}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-slate-500 py-4">No notes for this student yet.</p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}