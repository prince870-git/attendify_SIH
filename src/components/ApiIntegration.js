import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Copy, CheckCircle, AlertCircle } from 'lucide-react';
import { apiOperations } from '../lib/api';
import { config } from '../lib/config';

const ENTITIES = [
  { value: 'student', label: 'Student' },
  { value: 'attendanceRecord', label: 'AttendanceRecord' },
  { value: 'class', label: 'Class' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'studentNote', label: 'StudentNote' },
  { value: 'notificationLog', label: 'NotificationLog' },
  { value: 'schedule', label: 'Schedule' },
  { value: 'faceEmbedding', label: 'FaceEmbedding' }
];

const OPERATIONS = [
  { value: 'list', label: 'List All', method: 'GET' },
  { value: 'get', label: 'Get by ID', method: 'GET' },
  { value: 'create', label: 'Create New', method: 'POST' },
  { value: 'update', label: 'Update', method: 'PUT' },
  { value: 'delete', label: 'Delete', method: 'DELETE' }
];

export default function ApiIntegration() {
  const [selectedEntity, setSelectedEntity] = useState('schedule');
  const [selectedOperation, setSelectedOperation] = useState('list');
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateCode = async () => {
    setIsLoading(true);
    setCopied(false);
    
    try {
      const entity = selectedEntity;
      const operation = selectedOperation;
      
      let code = '';
      
      if (selectedLanguage === 'javascript') {
        code = generateJavaScriptCode(entity, operation);
      } else {
        code = generatePythonCode(entity, operation);
      }
      
      setGeneratedCode(code);
    } catch (error) {
      console.error('Error generating code:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateJavaScriptCode = (entity, operation) => {
    const entityName = ENTITIES.find(e => e.value === entity)?.label || entity;
    const operationName = OPERATIONS.find(o => o.value === operation)?.label || operation;
    
    return `// ${operationName} ${entityName} - JavaScript
import { apiOperations } from '../lib/api';

async function ${operation}${entityName}() {
  try {
    const result = await apiOperations.${entity}.${operation}(${
      operation === 'get' || operation === 'update' || operation === 'delete' 
        ? 'id' 
        : operation === 'create' || operation === 'update' 
          ? 'data' 
          : ''
    });
    
    if (result.success) {
      console.log('Success:', result.data);
      return result.data;
    } else {
      console.error('Error:', result.error);
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Usage example
${operation}${entityName}()
  .then(data => console.log('Data received:', data))
  .catch(error => console.error('Operation failed:', error));`;
  };

  const generatePythonCode = (entity, operation) => {
    const entityName = ENTITIES.find(e => e.value === entity)?.label || entity;
    const operationName = OPERATIONS.find(o => o.value === operation)?.label || operation;
    
    return `# ${operationName} ${entityName} - Python
import requests
import json

API_BASE_URL = "${config.apiBaseUrl}"
API_KEY = "${config.apiKey}"

def _request(method, endpoint, data=None):
    """Make API request"""
    url = f"{API_BASE_URL}/{endpoint}"
    headers = {
        "_key": API_KEY,
        "Content-Type": "application/json"
    }
    
    try:
        if method.upper() == "GET":
            response = requests.get(url, headers=headers)
        elif method.upper() == "POST":
            response = requests.post(url, headers=headers, json=data)
        elif method.upper() == "PUT":
            response = requests.put(url, headers=headers, json=data)
        elif method.upper() == "DELETE":
            response = requests.delete(url, headers=headers)
        
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"API Error: {e}")
        raise e

def ${operation}_${entity}(${
      operation === 'get' || operation === 'update' || operation === 'delete' 
        ? 'id' 
        : operation === 'create' || operation === 'update' 
          ? 'data' 
          : ''
    }):
    """${operationName} ${entityName}"""
    endpoint = "${entity}s"${operation === 'get' || operation === 'update' || operation === 'delete' ? ' + f"/{id}"' : ''}
    method = "${OPERATIONS.find(o => o.value === operation)?.method || 'GET'}"
    
    return _request(method, endpoint${operation === 'create' || operation === 'update' ? ', data' : ''})

# Usage example
if __name__ == "__main__":
    try:
        result = ${operation}_${entity}(${
          operation === 'get' || operation === 'update' || operation === 'delete' 
            ? '"your-id-here"' 
            : operation === 'create' || operation === 'update' 
              ? '{"key": "value"}' 
              : ''
        })
        print(f"Success: {result}")
    except Exception as e:
        print(f"Error: {e}")`;
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-800">API Integration</h1>
        <p className="text-slate-600">Generate code examples for reading and updating entities</p>
      </div>

      <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
        <CardHeader>
          <CardTitle>Example: API Operations</CardTitle>
          <p className="text-sm text-slate-600">
            Select an entity to generate code examples for reading and updating.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Entity Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Select Entity
              </label>
              <Select value={selectedEntity} onValueChange={setSelectedEntity}>
                <SelectTrigger>
                  <SelectValue placeholder="Select entity" />
                </SelectTrigger>
                <SelectContent>
                  {ENTITIES.map((entity) => (
                    <SelectItem key={entity.value} value={entity.value}>
                      {entity.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Operation
              </label>
              <Select value={selectedOperation} onValueChange={setSelectedOperation}>
                <SelectTrigger>
                  <SelectValue placeholder="Select operation" />
                </SelectTrigger>
                <SelectContent>
                  {OPERATIONS.map((op) => (
                    <SelectItem key={op.value} value={op.value}>
                      {op.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Language
              </label>
              <div className="flex space-x-2">
                <Button
                  variant={selectedLanguage === 'javascript' ? 'default' : 'outline'}
                  onClick={() => setSelectedLanguage('javascript')}
                  className="flex-1"
                >
                  JavaScript
                </Button>
                <Button
                  variant={selectedLanguage === 'python' ? 'default' : 'outline'}
                  onClick={() => setSelectedLanguage('python')}
                  className="flex-1"
                >
                  Python
                </Button>
              </div>
            </div>
          </div>

          <Button 
            onClick={generateCode} 
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            {isLoading ? 'Generating...' : 'Generate Code Example'}
          </Button>

          {/* Generated Code */}
          {generatedCode && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-800">
                  Generated Code ({selectedLanguage === 'javascript' ? 'JavaScript' : 'Python'})
                </h3>
                <Button
                  onClick={copyToClipboard}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {copied ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
              
              <div className="relative">
                <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                  <code>{generatedCode}</code>
                </pre>
              </div>
            </div>
          )}

          {/* API Status */}
          <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
            <AlertCircle className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-slate-800">API Configuration</p>
              <p className="text-xs text-slate-600">
                Base URL: https://app.base44.com/api | 
                Make sure to set your API key in environment variables
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
