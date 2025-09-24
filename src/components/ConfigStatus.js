import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { CheckCircle, AlertCircle, Key, Camera } from 'lucide-react';
import { config } from '../lib/config';

export default function ConfigStatus() {
  const isGoogleApiConfigured = config.googleApiKey && config.googleApiKey !== 'your-api-key-here';
  const isApiConfigured = config.apiKey && config.apiKey !== 'your-api-key-here';

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          API Configuration Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4" />
            <span className="text-sm font-medium">Google API (Face Recognition)</span>
          </div>
          <Badge variant={isGoogleApiConfigured ? "default" : "destructive"}>
            {isGoogleApiConfigured ? (
              <>
                <CheckCircle className="h-3 w-3 mr-1" />
                Configured
              </>
            ) : (
              <>
                <AlertCircle className="h-3 w-3 mr-1" />
                Not Configured
              </>
            )}
          </Badge>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            <span className="text-sm font-medium">Base44 API</span>
          </div>
          <Badge variant={isApiConfigured ? "default" : "destructive"}>
            {isApiConfigured ? (
              <>
                <CheckCircle className="h-3 w-3 mr-1" />
                Configured
              </>
            ) : (
              <>
                <AlertCircle className="h-3 w-3 mr-1" />
                Not Configured
              </>
            )}
          </Badge>
        </div>

        {isGoogleApiConfigured && (
          <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
            <strong>Google API Key:</strong> {config.googleApiKey.substring(0, 20)}...
          </div>
        )}
      </CardContent>
    </Card>
  );
}
