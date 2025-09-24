import { db } from '../lib/database';

export class Class {
  constructor(data) {
    this.id = data.id;
    this.class_name = data.class_name;
    this.section = data.section;
    this.subjects = data.subjects || [];
    this.teacher_name = data.teacher_name;
    this.academic_year = data.academic_year;
    this.total_students = data.total_students || 0;
    this.room_number = data.room_number;
    this.capacity = data.capacity;
    this.schedule = data.schedule || {};
    this.is_active = data.is_active !== undefined ? data.is_active : true;
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  static async create(data) {
    const classData = new Class({
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    const classes = await this.list();
    classes.push(classData);
    await db.set('classes', classes);
    return classData;
  }

  static async list() {
    const classes = await db.get('classes') || [];
    return classes.map(classData => new Class(classData));
  }

  static async findById(id) {
    const classes = await this.list();
    return classes.find(classData => classData.id === id);
  }

  static async findByClassName(className) {
    const classes = await this.list();
    return classes.find(classData => classData.class_name === className);
  }

  static async update(id, data) {
    const classes = await this.list();
    const index = classes.findIndex(classData => classData.id === id);
    
    if (index === -1) {
      throw new Error('Class not found');
    }

    classes[index] = new Class({
      ...classes[index],
      ...data,
      updated_at: new Date().toISOString()
    });

    await db.set('classes', classes);
    return classes[index];
  }

  static async delete(id) {
    const classes = await this.list();
    const filteredClasses = classes.filter(classData => classData.id !== id);
    await db.set('classes', filteredClasses);
    return true;
  }

  static async filter(criteria) {
    const classes = await this.list();
    return classes.filter(classData => {
      return Object.keys(criteria).every(key => {
        if (criteria[key] === undefined || criteria[key] === null) return true;
        return classData[key] === criteria[key];
      });
    });
  }

  static async getActiveClasses() {
    const classes = await this.list();
    return classes.filter(classData => classData.is_active);
  }

  static async addSubject(classId, subject) {
    const classData = await this.findById(classId);
    if (!classData) {
      throw new Error('Class not found');
    }

    if (!classData.subjects.includes(subject)) {
      classData.subjects.push(subject);
      await classData.save();
    }

    return classData;
  }

  static async removeSubject(classId, subject) {
    const classData = await this.findById(classId);
    if (!classData) {
      throw new Error('Class not found');
    }

    classData.subjects = classData.subjects.filter(s => s !== subject);
    await classData.save();

    return classData;
  }

  async save() {
    const classes = await Class.list();
    const index = classes.findIndex(c => c.id === this.id);
    
    if (index === -1) {
      classes.push(this);
    } else {
      classes[index] = this;
    }
    
    await db.set('classes', classes);
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      class_name: this.class_name,
      section: this.section,
      subjects: this.subjects,
      teacher_name: this.teacher_name,
      academic_year: this.academic_year,
      total_students: this.total_students,
      room_number: this.room_number,
      capacity: this.capacity,
      schedule: this.schedule,
      is_active: this.is_active,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}