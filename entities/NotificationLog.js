import { db } from '../lib/database';

export class NotificationLog {
  constructor(data) {
    this.id = data.id;
    this.student_id = data.student_id;
    this.student_name = data.student_name;
    this.message = data.message;
    this.status = data.status; // 'sent', 'failed', 'pending'
    this.type = data.type || 'WhatsApp'; // 'SMS', 'Email', 'WhatsApp'
    this.recipient = data.recipient; // phone number or email
    this.sent_at = data.sent_at;
    this.failed_reason = data.failed_reason;
    this.retry_count = data.retry_count || 0;
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  static async create(data) {
    const log = new NotificationLog({
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    const logs = await this.list();
    logs.push(log);
    await db.set('notification_logs', logs);
    return log;
  }

  static async list() {
    const logs = await db.get('notification_logs') || [];
    return logs.map(log => new NotificationLog(log));
  }

  static async findById(id) {
    const logs = await this.list();
    return logs.find(log => log.id === id);
  }

  static async update(id, data) {
    const logs = await this.list();
    const index = logs.findIndex(log => log.id === id);
    
    if (index === -1) {
      throw new Error('Notification log not found');
    }

    logs[index] = new NotificationLog({
      ...logs[index],
      ...data,
      updated_at: new Date().toISOString()
    });

    await db.set('notification_logs', logs);
    return logs[index];
  }

  static async delete(id) {
    const logs = await this.list();
    const filteredLogs = logs.filter(log => log.id !== id);
    await db.set('notification_logs', filteredLogs);
    return true;
  }

  static async filter(criteria) {
    const logs = await this.list();
    return logs.filter(log => {
      return Object.keys(criteria).every(key => {
        if (criteria[key] === undefined || criteria[key] === null) return true;
        return log[key] === criteria[key];
      });
    });
  }

  static async getByStudent(studentId) {
    const logs = await this.list();
    return logs.filter(log => log.student_id === studentId);
  }

  static async getByStatus(status) {
    const logs = await this.list();
    return logs.filter(log => log.status === status);
  }

  static async getPendingNotifications() {
    const logs = await this.list();
    return logs.filter(log => log.status === 'pending');
  }

  async save() {
    const logs = await NotificationLog.list();
    const index = logs.findIndex(l => l.id === this.id);
    
    if (index === -1) {
      logs.push(this);
    } else {
      logs[index] = this;
    }
    
    await db.set('notification_logs', logs);
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      student_id: this.student_id,
      student_name: this.student_name,
      message: this.message,
      status: this.status,
      type: this.type,
      recipient: this.recipient,
      sent_at: this.sent_at,
      failed_reason: this.failed_reason,
      retry_count: this.retry_count,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}