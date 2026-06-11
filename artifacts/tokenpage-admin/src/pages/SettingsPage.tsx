import React, { useState } from 'react';
import { useAdminKey } from '@/context/AdminKeyContext';
import { useTheme } from '@/context/ThemeContext';
import { adminApi, getAdminConfig } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Shield, ShieldAlert, KeyRound, Globe, Server, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { clearConfig, saveConfig } = useAdminKey();
  const { theme, setTheme } = useTheme();
  
  const config = getAdminConfig();
  const [baseUrl, setBaseUrl] = useState(config?.baseUrl || '');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  
  const isMock = import.meta.env.VITE_USE_MOCKS === 'true';
  const [density, setDensityState] = useState<'comfortable' | 'compact'>(() => {
    return (localStorage.getItem('tokenpage_density') as 'comfortable' | 'compact') || 'comfortable';
  });
  const setDensity = (v: 'comfortable' | 'compact') => {
    setDensityState(v);
    localStorage.setItem('tokenpage_density', v);
    toast.success(`Density set to ${v}`);
  };

  const handleSaveBaseUrl = async () => {
    if (!config) return;
    try {
      await saveConfig(baseUrl, config.apiKey, true); // Assume remember is true if they're editing here
      toast.success("API Base URL updated successfully.");
    } catch (e) {
      toast.error("Failed to update Base URL. Verify connection.");
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      await adminApi.healthCheck();
      setTestResult('success');
      toast.success('Connection successful');
    } catch (e) {
      setTestResult('error');
      toast.error('Connection failed');
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage console configuration and preferences.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Globe className="w-5 h-5 mr-2 text-muted-foreground" />
                Connection
              </CardTitle>
              <CardDescription>Configure the Tokenpage API endpoint.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="baseUrl">API Base URL</Label>
                <div className="flex gap-2">
                  <Input 
                    id="baseUrl" 
                    value={baseUrl} 
                    onChange={e => setBaseUrl(e.target.value)} 
                    disabled={isMock}
                  />
                  <Button onClick={handleSaveBaseUrl} disabled={isMock || baseUrl === config?.baseUrl}>Save</Button>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <div className="flex justify-between items-center">
                  <div className="text-sm">
                    <p className="font-medium">Connection Status</p>
                    <p className="text-muted-foreground text-xs">Verify API reachability</p>
                  </div>
                  <Button variant="secondary" onClick={handleTestConnection} disabled={isTesting || isMock}>
                    {isTesting ? 'Testing...' : 'Test Connection'}
                  </Button>
                </div>
                {testResult === 'success' && (
                  <div className="mt-2 text-xs text-emerald-500 flex items-center"><CheckCircle2 className="w-3 h-3 mr-1" /> API is healthy and reachable.</div>
                )}
                {testResult === 'error' && (
                  <div className="mt-2 text-xs text-rose-500 flex items-center"><XCircle className="w-3 h-3 mr-1" /> Connection failed. Check URL and Network.</div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <MonitorSmartphone className="w-5 h-5 mr-2 text-muted-foreground" />
                Appearance
              </CardTitle>
              <CardDescription>Customize the console theme and density.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <p className="text-sm font-medium mb-3">Theme</p>
                <RadioGroup value={theme} onValueChange={(v: any) => setTheme(v)} className="flex flex-col space-y-2">
                  <div className="flex items-center space-x-2 border border-border p-3 rounded-md hover:bg-muted/50 cursor-pointer" onClick={() => setTheme('light')}>
                    <RadioGroupItem value="light" id="r1" />
                    <Label htmlFor="r1" className="cursor-pointer font-medium">Light Mode</Label>
                  </div>
                  <div className="flex items-center space-x-2 border border-border p-3 rounded-md hover:bg-muted/50 cursor-pointer" onClick={() => setTheme('dark')}>
                    <RadioGroupItem value="dark" id="r2" />
                    <Label htmlFor="r2" className="cursor-pointer font-medium">Dark Mode</Label>
                  </div>
                  <div className="flex items-center space-x-2 border border-border p-3 rounded-md hover:bg-muted/50 cursor-pointer" onClick={() => setTheme('system')}>
                    <RadioGroupItem value="system" id="r3" />
                    <Label htmlFor="r3" className="cursor-pointer font-medium">System Default</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <p className="text-sm font-medium mb-3">Density</p>
                <RadioGroup value={density} onValueChange={setDensity} className="flex flex-col space-y-2">
                  <div className="flex items-center space-x-2 border border-border p-3 rounded-md hover:bg-muted/50 cursor-pointer" onClick={() => setDensity('comfortable')}>
                    <RadioGroupItem value="comfortable" id="d1" />
                    <div>
                      <Label htmlFor="d1" className="cursor-pointer font-medium">Comfortable</Label>
                      <p className="text-xs text-muted-foreground">More spacing, easier to scan</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 border border-border p-3 rounded-md hover:bg-muted/50 cursor-pointer" onClick={() => setDensity('compact')}>
                    <RadioGroupItem value="compact" id="d2" />
                    <div>
                      <Label htmlFor="d2" className="cursor-pointer font-medium">Compact</Label>
                      <p className="text-xs text-muted-foreground">Denser tables, more data visible</p>
                    </div>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-rose-500/20 shadow-[0_0_15px_rgba(225,29,72,0.05)]">
            <CardHeader>
              <CardTitle className="flex items-center text-lg text-rose-500">
                <ShieldAlert className="w-5 h-5 mr-2" />
                Security & Authentication
              </CardTitle>
              <CardDescription>Manage your active admin session.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-md">
                <h4 className="text-sm font-semibold text-rose-500 flex items-center mb-1">
                  <Shield className="w-4 h-4 mr-1" /> Privileged Session Active
                </h4>
                <p className="text-xs text-rose-500/80">
                  This browser holds an admin API key in memory. You have full read/write access to all tenants and users.
                </p>
              </div>

              <div className="pt-2">
                <Button variant="destructive" className="w-full" onClick={clearConfig}>
                  <KeyRound className="w-4 h-4 mr-2" />
                  Clear Key & Lock Console
                </Button>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  You will need to re-enter the API key to regain access.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg">
                <Server className="w-5 h-5 mr-2 text-muted-foreground" />
                System Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">Version</span>
                <span className="font-mono">{import.meta.env.VITE_APP_VERSION || 'dev'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">Environment</span>
                <span className="font-mono">{import.meta.env.MODE}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Mock Data</span>
                <span className="font-mono">{isMock ? 'Enabled' : 'Disabled'}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Inline fix for MonitorSmartphone import
function MonitorSmartphone(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M18 6V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v2"/><path d="M22 10v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M12 16v.01"/></svg>;
}
