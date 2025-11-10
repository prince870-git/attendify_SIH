# 👁️‍🗨️ Face Recognition Classroom Attendance System

![Python](https://img.shields.io/badge/Built%20with-Python-blue?style=for-the-badge)
![OpenCV](https://img.shields.io/badge/Library-OpenCV-green?style=for-the-badge)
![AI](https://img.shields.io/badge/AI-Face%20Recognition-yellow?style=for-the-badge)

---

## 🧠 Project Overview
The **Face Recognition Classroom Attendance System** is an **AI-based automated attendance solution** designed to replace manual roll calls in educational institutions.  
It uses **computer vision and face recognition** to detect and identify students in real-time using live camera feeds. Attendance is recorded automatically, ensuring **speed, accuracy, and prevention of proxy attendance**.

---

## 🧩 Problem Statement
Manual attendance processes are:
- Time-consuming and inefficient for large classrooms.
- Prone to human error and manipulation (proxy attendance).
- Difficult to track across multiple lectures.

### ✅ **Solution**
An AI-powered system that:
- Automatically captures attendance via cameras using face recognition.  
- Detects multiple faces simultaneously.  
- Records attendance in real time into a CSV or SQLite database.  
- Optionally provides a **web dashboard** for monitoring and analytics.

---

## ⚙️ System Overview
| Component | Function |
|------------|-----------|
| **Camera** | Captures live images of students continuously |
| **Face Detection** | Detects multiple student faces in real-time |
| **Face Recognition** | Identifies faces using pre-stored images |
| **Database** | Stores attendance automatically (CSV/SQLite) |
| **Dashboard (Optional)** | Web interface for attendance reports and analytics |

---

## ✨ Key Features
- 👥 **Multi-face detection** – Detects several students in one frame.  
- 🤖 **Auto capture** – No manual intervention needed.  
- ⏰ **Lecture-wise tracking** – Attendance stored per lecture.  
- 💾 **Database storage** – CSV/SQLite support.  
- 📊 **Live dashboard** – Optional real-time report visualization.  
- 🚪 **Late detection** – Periodic capture marks latecomers.  
- 🧍‍♂️ **Proxy prevention** – Uses multiple face angles per student.  
- ⚡ **Real-time performance** – Optimized recognition for live video.  
- 📩 **Notifications** – Optional alerts for absent students.  
- 🏫 **Scalability** – Works across classrooms or entire institutions.

---

## 🧰 Hardware Setup
- 📸 **Camera:** High-resolution webcam or IP camera.  
- 📍 **Placement:** Front of the classroom at eye-level height.  
- 🔭 **Field of View:** Wide-angle lens for full coverage.  
- 💡 **Lighting:** Well-lit environment for clear detection.  
- 🧱 **Mount:** Tripod or fixed mount for stability.

---

## 💻 Software Tools
| Tool | Purpose |
|------|----------|
| **Python** | Main programming language |
| **OpenCV** | Video capture and face detection |
| **face_recognition (dlib)** | Face encoding and identification |
| **NumPy / Pandas** | Data handling and CSV operations |
| **SQLite / CSV** | Attendance storage |
| **Flask / Django** | Optional dashboard and analytics |
| **MediaPipe / dlib landmarks** | Face angle and pose detection |
| **threading / multiprocessing** | Real-time optimization |

---

## 🔧 Implementation Steps

### **Step 1: Prepare Student Data**
- Collect 1–5 images per student (different angles).
- Store in the `students/` folder.
- Naming format: `rollno_name.jpg` or `rollno_name_1.jpg`.

### **Step 2: Encode Faces**
Encodes all student faces and saves vectors for recognition.
```python
import face_recognition
import os
import numpy as np

path = 'students'
images, student_names = [], []
for img_name in os.listdir(path):
    img = face_recognition.load_image_file(f"{path}/{img_name}")
    encoding = face_recognition.face_encodings(img)[0]
    images.append(encoding)
    student_names.append(os.path.splitext(img_name)[0])

np.save('encodings.npy', images)
np.save('names.npy', student_names)

