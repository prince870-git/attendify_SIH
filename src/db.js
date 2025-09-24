import Dexie from "dexie";

// Create IndexedDB database
export const db = new Dexie("attendanceDB");

// Define tables
db.version(1).stores({
  students: "++id,student_id,full_name,email,class_name,section,roll_number,is_active,created_at",
  classes: "++id,class_name,section,subjects,teacher_name,academic_year,total_students,is_active,created_at",
  attendance_records: "++id,student_id,student_name,class_name,section,subject,attendance_date,status,method,created_at",
  notification_logs: "++id,student_id,student_name,message,status,type,recipient,sent_at,created_at",
  schedules: "++id,class_name,section,date,schedule_items,is_active,created_at",
  student_notes: "++id,student_id,student_name,content,created_by,note_type,is_important,created_at",
  face_embeddings: "++id,student_id,embedding_data,sample_image_url,angle,confidence,model_version,created_at",
  faculties: "++id,name,initials,email,phone,subjects,roles,department,qualification,experience_years,is_active,created_at"
});

// Open the database
db.open().catch(err => {
  console.error("Failed to open database:", err);
});

export default db;
