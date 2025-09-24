import { db } from '../lib/database';

export class FaceEmbedding {
  constructor(data) {
    this.id = data.id;
    this.student_id = data.student_id;
    this.embedding_data = data.embedding_data; // 128-dimensional face embedding vector
    this.sample_image_url = data.sample_image_url;
    this.angle = data.angle; // 'front', 'left', 'right', 'up', 'down'
    this.confidence = data.confidence || 0;
    this.model_version = data.model_version || '1.0';
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  static async create(data) {
    const embedding = new FaceEmbedding({
      ...data,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    
    const embeddings = await this.list();
    embeddings.push(embedding);
    await db.set('face_embeddings', embeddings);
    return embedding;
  }

  static async list() {
    const embeddings = await db.get('face_embeddings') || [];
    return embeddings.map(embedding => new FaceEmbedding(embedding));
  }

  static async findById(id) {
    const embeddings = await this.list();
    return embeddings.find(embedding => embedding.id === id);
  }

  static async update(id, data) {
    const embeddings = await this.list();
    const index = embeddings.findIndex(embedding => embedding.id === id);
    
    if (index === -1) {
      throw new Error('Face embedding not found');
    }

    embeddings[index] = new FaceEmbedding({
      ...embeddings[index],
      ...data,
      updated_at: new Date().toISOString()
    });

    await db.set('face_embeddings', embeddings);
    return embeddings[index];
  }

  static async delete(id) {
    const embeddings = await this.list();
    const filteredEmbeddings = embeddings.filter(embedding => embedding.id !== id);
    await db.set('face_embeddings', filteredEmbeddings);
    return true;
  }

  static async filter(criteria) {
    const embeddings = await this.list();
    return embeddings.filter(embedding => {
      return Object.keys(criteria).every(key => {
        if (criteria[key] === undefined || criteria[key] === null) return true;
        return embedding[key] === criteria[key];
      });
    });
  }

  static async getByStudent(studentId) {
    const embeddings = await this.list();
    return embeddings.filter(embedding => embedding.student_id === studentId);
  }

  static async getByStudentAndAngle(studentId, angle) {
    const embeddings = await this.list();
    return embeddings.find(embedding => 
      embedding.student_id === studentId && embedding.angle === angle
    );
  }

  static async getAllStudentEmbeddings(studentId) {
    const embeddings = await this.getByStudent(studentId);
    return embeddings.sort((a, b) => a.angle.localeCompare(b.angle));
  }

  static async deleteByStudent(studentId) {
    const embeddings = await this.list();
    const filteredEmbeddings = embeddings.filter(embedding => embedding.student_id !== studentId);
    await db.set('face_embeddings', filteredEmbeddings);
    return true;
  }

  async save() {
    const embeddings = await FaceEmbedding.list();
    const index = embeddings.findIndex(e => e.id === this.id);
    
    if (index === -1) {
      embeddings.push(this);
    } else {
      embeddings[index] = this;
    }
    
    await db.set('face_embeddings', embeddings);
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      student_id: this.student_id,
      embedding_data: this.embedding_data,
      sample_image_url: this.sample_image_url,
      angle: this.angle,
      confidence: this.confidence,
      model_version: this.model_version,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}