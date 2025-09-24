// Simple AI Assistant without external APIs
export class SimpleAIAssistant {
  constructor() {
    this.responses = {
      greeting: [
        "Hello! I'm your AI attendance assistant. How can I help you today?",
        "Hi there! I'm here to help with attendance questions. What would you like to know?",
        "Welcome! I can help you with attendance tracking and student management."
      ],
      attendance: [
        "Today's attendance looks good! Most students are present.",
        "I can see the attendance data for your class. Would you like specific details?",
        "The attendance rate is above 90% today. Great job!"
      ],
      students: [
        "I can help you find information about your students.",
        "Let me check the student database for you.",
        "Here's what I found about your students."
      ],
      help: [
        "I can help you with:\n- Checking attendance records\n- Finding student information\n- Generating reports\n- Managing classes\n\nWhat would you like to do?",
        "I'm here to assist with:\n- Attendance tracking\n- Student management\n- Class organization\n- Report generation\n\nHow can I help you today?"
      ],
      default: [
        "I understand you're asking about that. Let me help you with that information.",
        "That's a great question! Let me provide you with the details.",
        "I can help you with that. Here's what I found.",
        "Let me assist you with that request."
      ]
    };
  }

  async processMessage(message, context = {}) {
    const lowerMessage = message.toLowerCase();
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    // Determine response type based on keywords
    let responseType = 'default';
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      responseType = 'greeting';
    } else if (lowerMessage.includes('attendance') || lowerMessage.includes('present') || lowerMessage.includes('absent')) {
      responseType = 'attendance';
    } else if (lowerMessage.includes('student') || lowerMessage.includes('class') || lowerMessage.includes('pupil')) {
      responseType = 'students';
    } else if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
      responseType = 'help';
    }
    
    // Get random response from appropriate category
    const responses = this.responses[responseType];
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    // Add context-specific information if available
    let enhancedResponse = randomResponse;
    
    if (context.students && context.students.length > 0) {
      enhancedResponse += `\n\nI can see you have ${context.students.length} students in your system.`;
    }
    
    if (context.selectedClass) {
      enhancedResponse += `\n\nCurrently viewing: ${context.selectedClass}`;
    }
    
    if (context.selectedSubject) {
      enhancedResponse += ` - ${context.selectedSubject}`;
    }
    
    return {
      content: enhancedResponse,
      role: 'assistant',
      timestamp: new Date().toISOString()
    };
  }

  async generateAttendanceSummary(students, attendanceData) {
    const totalStudents = students.length;
    const presentCount = attendanceData?.present || 0;
    const absentCount = attendanceData?.absent || 0;
    const attendanceRate = totalStudents > 0 
      ? (presentCount / totalStudents * 100).toFixed(1) 
      : "0.0";
    
    return {
      content: `## Attendance Summary\n\n**Total Students:** ${totalStudents}\n**Present:** ${presentCount}\n**Absent:** ${absentCount}\n**Attendance Rate:** ${attendanceRate}%\n\n${attendanceRate >= 90 ? '🎉 Excellent attendance!' : attendanceRate >= 75 ? '👍 Good attendance' : '⚠️ Attendance needs improvement'}`,
      role: 'assistant',
      timestamp: new Date().toISOString()
    };
  }

  async generateStudentReport(student) {
    return {
      content: `## Student Report: ${student.full_name}\n\n**Student ID:** ${student.student_id}\n**Class:** ${student.class_name}\n**Email:** ${student.email || 'Not provided'}\n**Status:** ${student.status}\n\nThis student is currently ${student.is_active ? 'active' : 'inactive'} in the system.`,
      role: 'assistant',
      timestamp: new Date().toISOString()
    };
  }
}

export const simpleAI = new SimpleAIAssistant();
