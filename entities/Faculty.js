import { db } from '../lib/database';

export class Faculty {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.initials = data.initials;
    this.email = data.email;
    this.phone = data.phone;
    this.subjects = data.subjects || [];
    this.roles = data.roles || [];
    this.department = data.department;
    this.qualification = data.qualification;
    this.experience_years = data.experience_years;
    this.is_active = data.is_active !== undefined ? data.is_active : true;
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  static async create(data) {
    const faculty = new Faculty({
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    const faculties = await this.list();
    faculties.push(faculty);
    await db.set('faculties', faculties);
    return faculty;
  }

  static async list() {
    const faculties = await db.get('faculties') || [];
    return faculties.map(faculty => new Faculty(faculty));
  }

  static async findById(id) {
    const faculties = await this.list();
    return faculties.find(faculty => faculty.id === id);
  }

  static async findByInitials(initials) {
    const faculties = await this.list();
    return faculties.find(faculty => faculty.initials === initials);
  }

  static async update(id, data) {
    const faculties = await this.list();
    const index = faculties.findIndex(faculty => faculty.id === id);
    
    if (index === -1) {
      throw new Error('Faculty not found');
    }

    faculties[index] = new Faculty({
      ...faculties[index],
      ...data,
      updated_at: new Date().toISOString()
    });

    await db.set('faculties', faculties);
    return faculties[index];
  }

  static async delete(id) {
    const faculties = await this.list();
    const filteredFaculties = faculties.filter(faculty => faculty.id !== id);
    await db.set('faculties', filteredFaculties);
    return true;
  }

  static async filter(criteria) {
    const faculties = await this.list();
    return faculties.filter(faculty => {
      return Object.keys(criteria).every(key => {
        if (criteria[key] === undefined || criteria[key] === null) return true;
        return faculty[key] === criteria[key];
      });
    });
  }

  static async getActiveFaculties() {
    const faculties = await this.list();
    return faculties.filter(faculty => faculty.is_active);
  }

  async save() {
    const faculties = await Faculty.list();
    const index = faculties.findIndex(f => f.id === this.id);
    
    if (index === -1) {
      faculties.push(this);
    } else {
      faculties[index] = this;
    }
    
    await db.set('faculties', faculties);
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      initials: this.initials,
      email: this.email,
      phone: this.phone,
      subjects: this.subjects,
      roles: this.roles,
      department: this.department,
      qualification: this.qualification,
      experience_years: this.experience_years,
      is_active: this.is_active,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}