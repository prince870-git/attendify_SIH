import { db } from "../db";

export class AttendanceRecord {
  constructor(data) {
    this.id = data.id;
    this.student_id = data.student_id;
    this.student_name = data.student_name;
    this.class_name = data.class_name;
    this.section = data.section;
    this.subject = data.subject;
    this.attendance_date = data.attendance_date;
    this.attendance_time = data.attendance_time;
    this.status = data.status; // 'present', 'absent', 'late', 'excused'
    this.method = data.method; // 'manual', 'face_recognition', 'qr_code'
    this.marked_by = data.marked_by;
    this.notes = data.notes;
    this.latitude = data.latitude;
    this.longitude = data.longitude;
    this.device_info = data.device_info;
    this.detected_frames = data.detected_frames || 0;
    this.confidence = data.confidence || 0;
    this.teacher_override = data.teacher_override || false;
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  static async create(data) {
    const record = new AttendanceRecord({
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    const records = await this.list();
    records.push(record);
    await db.attendance_records.put(records);
    return record;
  }

  static async list() {
    const records = await db.attendance_records.toArray();
    return records.map(record => new AttendanceRecord(record));
  }

  static async findById(id) {
    const records = await this.list();
    return records.find(record => record.id === id);
  }

  static async update(id, data) {
    const records = await this.list();
    const index = records.findIndex(record => record.id === id);
    
    if (index === -1) {
      throw new Error('Attendance record not found');
    }

    records[index] = new AttendanceRecord({
      ...records[index],
      ...data,
      updated_at: new Date().toISOString()
    });

    await db.attendance_records.put(records);
    return records[index];
  }

  static async delete(id) {
    const records = await this.list();
    const filteredRecords = records.filter(record => record.id !== id);
    localStorage.setItem('attendance_records', JSON.stringify(filteredRecords));
    return true;
  }

  static async filter(criteria) {
    const records = await this.list();
    return records.filter(record => {
      return Object.keys(criteria).every(key => {
        if (criteria[key] === undefined || criteria[key] === null) return true;
        return record[key] === criteria[key];
      });
    });
  }

  static async getByDateRange(startDate, endDate) {
    const records = await this.list();
    return records.filter(record => {
      const recordDate = new Date(record.attendance_date);
      return recordDate >= new Date(startDate) && recordDate <= new Date(endDate);
    });
  }

  static async getByStudent(studentId, startDate, endDate) {
    const records = await this.list();
    return records.filter(record => {
      const matchesStudent = record.student_id === studentId;
      if (!startDate && !endDate) return matchesStudent;
      
      const recordDate = new Date(record.attendance_date);
      const start = startDate ? new Date(startDate) : new Date('1900-01-01');
      const end = endDate ? new Date(endDate) : new Date('2100-12-31');
      
      return matchesStudent && recordDate >= start && recordDate <= end;
    });
  }

  static async getAttendanceStats(class_name, subject, startDate, endDate) {
    const records = await this.filter({
      class_name,
      subject,
      attendance_date: startDate ? { $gte: startDate, $lte: endDate } : undefined
    });

    const stats = {
      total: records.length,
      present: records.filter(r => r.status === 'present').length,
      absent: records.filter(r => r.status === 'absent').length,
      late: records.filter(r => r.status === 'late').length,
      excused: records.filter(r => r.status === 'excused').length
    };

    stats.attendance_percentage = stats.total > 0 ? (stats.present / stats.total) * 100 : 0;
    
    return stats;
  }

  static async getStudentAttendanceSummary(studentId, startDate, endDate) {
    const records = await this.getByStudent(studentId, startDate, endDate);
    
    const summary = {
      total_days: records.length,
      present_days: records.filter(r => r.status === 'present').length,
      absent_days: records.filter(r => r.status === 'absent').length,
      late_days: records.filter(r => r.status === 'late').length,
      excused_days: records.filter(r => r.status === 'excused').length,
      attendance_percentage: 0
    };

    if (summary.total_days > 0) {
      summary.attendance_percentage = (summary.present_days / summary.total_days) * 100;
    }

    return summary;
  }

  async save() {
    const records = await AttendanceRecord.list();
    const index = records.findIndex(r => r.id === this.id);
    
    if (index === -1) {
      records.push(this);
    } else {
      records[index] = this;
    }
    
    await db.attendance_records.put(records);
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      student_id: this.student_id,
      student_name: this.student_name,
      class_name: this.class_name,
      section: this.section,
      subject: this.subject,
      attendance_date: this.attendance_date,
      attendance_time: this.attendance_time,
      status: this.status,
      method: this.method,
      marked_by: this.marked_by,
      notes: this.notes,
      latitude: this.latitude,
      longitude: this.longitude,
      device_info: this.device_info,
      detected_frames: this.detected_frames,
      confidence: this.confidence,
      teacher_override: this.teacher_override,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}