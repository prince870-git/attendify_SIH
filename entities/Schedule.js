import { db } from '../lib/database';

export class Schedule {
  constructor(data) {
    this.id = data.id;
    this.class_name = data.class_name;
    this.section = data.section;
    this.date = data.date;
    this.schedule_items = data.schedule_items || [];
    this.is_active = data.is_active !== undefined ? data.is_active : true;
    this.created_by = data.created_by || 'Admin';
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  static async create(data) {
    const schedule = new Schedule({
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    const schedules = await this.list();
    schedules.push(schedule);
    await db.set('schedules', schedules);
    return schedule;
  }

  static async list() {
    const schedules = await db.get('schedules') || [];
    return schedules.map(schedule => new Schedule(schedule));
  }

  static async findById(id) {
    const schedules = await this.list();
    return schedules.find(schedule => schedule.id === id);
  }

  static async update(id, data) {
    const schedules = await this.list();
    const index = schedules.findIndex(schedule => schedule.id === id);
    
    if (index === -1) {
      throw new Error('Schedule not found');
    }

    schedules[index] = new Schedule({
      ...schedules[index],
      ...data,
      updated_at: new Date().toISOString()
    });

    await db.set('schedules', schedules);
    return schedules[index];
  }

  static async delete(id) {
    const schedules = await this.list();
    const filteredSchedules = schedules.filter(schedule => schedule.id !== id);
    await db.set('schedules', filteredSchedules);
    return true;
  }

  static async filter(criteria) {
    const schedules = await this.list();
    return schedules.filter(schedule => {
      return Object.keys(criteria).every(key => {
        if (criteria[key] === undefined || criteria[key] === null) return true;
        return schedule[key] === criteria[key];
      });
    });
  }

  static async getByClassAndDate(className, section, date) {
    const schedules = await this.list();
    return schedules.find(schedule => 
      schedule.class_name === className && 
      schedule.section === section && 
      schedule.date === date
    );
  }

  static async getByDateRange(startDate, endDate) {
    const schedules = await this.list();
    return schedules.filter(schedule => {
      const scheduleDate = new Date(schedule.date);
      return scheduleDate >= new Date(startDate) && scheduleDate <= new Date(endDate);
    });
  }

  static async getActiveSchedules() {
    const schedules = await this.list();
    return schedules.filter(schedule => schedule.is_active);
  }

  async save() {
    const schedules = await Schedule.list();
    const index = schedules.findIndex(s => s.id === this.id);
    
    if (index === -1) {
      schedules.push(this);
    } else {
      schedules[index] = this;
    }
    
    await db.set('schedules', schedules);
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      class_name: this.class_name,
      section: this.section,
      date: this.date,
      schedule_items: this.schedule_items,
      is_active: this.is_active,
      created_by: this.created_by,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}