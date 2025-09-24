export class User {
  constructor(data) {
    this.id = data.id;
    this.email = data.email;
    this.full_name = data.full_name;
    this.role = data.role || 'admin';
    this.student_id = data.student_id;
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  static async me() {
    // Mock user for demo
    return {
      id: '1',
      email: 'admin@attendance.com',
      full_name: 'Admin User',
      role: 'admin',
      student_id: null
    };
  }

  static async login() {
    // Mock login
    return { success: true };
  }

  static async logout() {
    // Mock logout
    return { success: true };
  }

  static async updateMyUserData(data) {
    // Mock update
    return { success: true };
  }
}
