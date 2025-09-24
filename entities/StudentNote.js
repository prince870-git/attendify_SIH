import { db } from '../lib/database';

export class StudentNote {
  constructor(data) {
    this.id = data.id;
    this.student_id = data.student_id;
    this.student_name = data.student_name;
    this.content = data.content;
    this.created_by = data.created_by || 'Teacher';
    this.note_type = data.note_type || 'general';
    this.is_important = data.is_important || false;
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  static async create(data) {
    const note = new StudentNote({
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    const notes = await this.list();
    notes.push(note);
    await db.set('student_notes', notes);
    return note;
  }

  static async list() {
    const notes = await db.get('student_notes') || [];
    return notes.map(note => new StudentNote(note));
  }

  static async findById(id) {
    const notes = await this.list();
    return notes.find(note => note.id === id);
  }

  static async update(id, data) {
    const notes = await this.list();
    const index = notes.findIndex(note => note.id === id);
    
    if (index === -1) {
      throw new Error('Student note not found');
    }

    notes[index] = new StudentNote({
      ...notes[index],
      ...data,
      updated_at: new Date().toISOString()
    });

    await db.set('student_notes', notes);
    return notes[index];
  }

  static async delete(id) {
    const notes = await this.list();
    const filteredNotes = notes.filter(note => note.id !== id);
    await db.set('student_notes', filteredNotes);
    return true;
  }

  static async filter(criteria) {
    const notes = await this.list();
    return notes.filter(note => {
      return Object.keys(criteria).every(key => {
        if (criteria[key] === undefined || criteria[key] === null) return true;
        return note[key] === criteria[key];
      });
    });
  }

  static async getByStudent(studentId) {
    const notes = await this.list();
    return notes.filter(note => note.student_id === studentId);
  }

  async save() {
    const notes = await StudentNote.list();
    const index = notes.findIndex(n => n.id === this.id);
    
    if (index === -1) {
      notes.push(this);
    } else {
      notes[index] = this;
    }
    
    await db.set('student_notes', notes);
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      student_id: this.student_id,
      student_name: this.student_name,
      content: this.content,
      created_by: this.created_by,
      note_type: this.note_type,
      is_important: this.is_important,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}