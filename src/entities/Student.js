import { db } from "../db";

export class Student {
  constructor(data) {
    this.id = data.id;
    this.student_id = data.student_id;
    this.full_name = data.full_name;
    this.email = data.email;
    this.phone = data.phone;
    this.class_name = data.class_name;
    this.section = data.section;
    this.roll_number = data.roll_number;
    this.date_of_birth = data.date_of_birth;
    this.address = data.address;
    this.parent_name = data.parent_name;
    this.parent_phone = data.parent_phone;
    this.photo_url = data.photo_url;
    this.face_embedding = data.face_embedding;
    this.enrollment_photos = data.enrollment_photos || {};
    this.enrollment_status = data.enrollment_status || false;
    this.is_active = data.is_active !== undefined ? data.is_active : true;
    this.status = data.status || 'active';
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  static async create(data) {
    const student = new Student({
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    const students = await this.list();
    students.push(student);
    await db.students.put(students);
    return student;
  }

  static async list() {
    const students = await db.students.toArray();
    return students.map(student => new Student(student));
  }

  static async findById(id) {
    const students = await this.list();
    return students.find(student => student.id === id);
  }

  static async findByStudentId(studentId) {
    const students = await this.list();
    return students.find(student => student.student_id === studentId);
  }

  static async update(id, data) {
    const students = await this.list();
    const index = students.findIndex(student => student.id === id);
    
    if (index === -1) {
      throw new Error('Student not found');
    }

    students[index] = new Student({
      ...students[index],
      ...data,
      updated_at: new Date().toISOString()
    });

    await db.students.put(students);
    return students[index];
  }

  static async delete(id) {
    const students = await this.list();
    const filteredStudents = students.filter(student => student.id !== id);
    localStorage.setItem('students', JSON.stringify(filteredStudents));
    return true;
  }

  static async filter(criteria) {
    const students = await this.list();
    return students.filter(student => {
      return Object.keys(criteria).every(key => {
        if (criteria[key] === undefined || criteria[key] === null) return true;
        return student[key] === criteria[key];
      });
    });
  }

  static async search(query) {
    const students = await this.list();
    const lowercaseQuery = query.toLowerCase();
    
    return students.filter(student => 
      student.full_name.toLowerCase().includes(lowercaseQuery) ||
      student.student_id.toLowerCase().includes(lowercaseQuery) ||
      student.email?.toLowerCase().includes(lowercaseQuery) ||
      student.roll_number?.toLowerCase().includes(lowercaseQuery)
    );
  }

  async save() {
    const students = await Student.list();
    const index = students.findIndex(s => s.id === this.id);
    
    if (index === -1) {
      students.push(this);
    } else {
      students[index] = this;
    }
    
    await db.students.put(students);
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      student_id: this.student_id,
      full_name: this.full_name,
      email: this.email,
      phone: this.phone,
      class_name: this.class_name,
      section: this.section,
      roll_number: this.roll_number,
      date_of_birth: this.date_of_birth,
      address: this.address,
      parent_name: this.parent_name,
      parent_phone: this.parent_phone,
      photo_url: this.photo_url,
      face_embedding: this.face_embedding,
      enrollment_photos: this.enrollment_photos,
      enrollment_status: this.enrollment_status,
      is_active: this.is_active,
      status: this.status,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}