// Simple in-memory database for demo purposes
class Database {
  constructor() {
    this.data = {};
  }

  async get(key) {
    return this.data[key] || null;
  }

  async set(key, value) {
    this.data[key] = value;
    return true;
  }

  async delete(key) {
    delete this.data[key];
    return true;
  }

  async clear() {
    this.data = {};
    return true;
  }
}

export const db = new Database();
