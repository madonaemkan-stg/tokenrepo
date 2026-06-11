import React, { useState } from 'react';
import { useAdminKey } from '@/context/AdminKeyContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Shield, Eye, EyeOff, KeyRound, Loader2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function AdminKeyGate({ children }: { children: React.ReactNode }) {
  const { isConfigured, isChecking, saveConfig } = useAdminKey();
  const [baseUrl, setBaseUrl] = useState(() => localStorage.getItem('tokenpage_admin_base_url') || 'http://localhost:3000');
  const [apiKey, setApiKey] = useState('');
  const [remember, setRemember] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isChecking) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isConfigured) {
    return <>{children}</>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    if (!baseUrl || !apiKey) {
      setError('Base URL and API Key are required.');
      setIsSubmitting(false);
      return;
    }

    try {
      const success = await saveConfig(baseUrl, apiKey, remember);
      if (!success) {
        setError('Invalid API Key or cannot reach server. Check the URL and try again.');
      }
    } catch (err) {
      setError('Connection failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
      
      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-primary/20 text-primary rounded-xl flex items-center justify-center mb-6">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Tokenpage Admin</h1>
          <p className="text-muted-foreground">Secure Identity Operations Console</p>
        </div>

        <Alert variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Privileged Access</AlertTitle>
          <AlertDescription className="text-xs mt-1">
            This admin interface uses a privileged API key. Only use it from a trusted device and network. Never share screenshots showing secrets.
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-6 bg-card p-8 rounded-xl border border-border shadow-xl">
          {error && (
            <div className="text-sm font-medium text-destructive bg-destructive/10 px-3 py-2 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="baseUrl" className="text-sm font-medium">API Base URL</Label>
            <Input 
              id="baseUrl" 
              type="url" 
              placeholder="http://localhost:3000" 
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className="bg-background"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="apiKey" className="text-sm font-medium">Admin API Key</Label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                id="apiKey" 
                type={showKey ? "text" : "password"} 
                placeholder="tk_admin_..." 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="pl-10 pr-10 bg-background font-mono text-sm"
                required
              />
              <button 
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
                tabIndex={-1}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox 
              id="remember" 
              checked={remember}
              onCheckedChange={(c) => setRemember(c === true)}
            />
            <Label htmlFor="remember" className="text-sm font-normal text-muted-foreground cursor-pointer">
              Remember key for this browser (Not recommended for shared devices)
            </Label>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connecting...
              </>
            ) : (
              'Access Console'
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
