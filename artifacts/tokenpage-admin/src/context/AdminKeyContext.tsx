import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getStorage, setStorage, removeStorage } from '@/lib/storage';
import { setAdminConfig, clearAdminConfig, adminApi } from '@/lib/api-client';

interface AdminKeyContextType {
  isConfigured: boolean;
  isChecking: boolean;
  saveConfig: (baseUrl: string, apiKey: string, remember: boolean) => Promise<boolean>;
  clearConfig: () => void;
}

const AdminKeyContext = createContext<AdminKeyContextType | null>(null);

const STORAGE_KEY_BASE_URL = 'tokenpage_admin_base_url';
const STORAGE_KEY_API_KEY = 'tokenpage_admin_api_key';

export function AdminKeyProvider({ children }: { children: ReactNode }) {
  const [isConfigured, setIsConfigured] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkSavedConfig = async () => {
      const isMock = import.meta.env.VITE_USE_MOCKS === 'true';
      if (isMock) {
        setAdminConfig({ baseUrl: 'mock://', apiKey: 'mock-key' });
        setIsConfigured(true);
        setIsChecking(false);
        return;
      }

      const savedBaseUrl = getStorage(STORAGE_KEY_BASE_URL);
      const savedApiKey = getStorage(STORAGE_KEY_API_KEY);

      if (savedBaseUrl && savedApiKey) {
        try {
          setAdminConfig({ baseUrl: savedBaseUrl, apiKey: savedApiKey });
          // Verify
          await adminApi.healthCheck();
          setIsConfigured(true);
        } catch (err) {
          clearAdminConfig();
          removeStorage(STORAGE_KEY_API_KEY);
          setIsConfigured(false);
        }
      }
      setIsChecking(false);
    };

    checkSavedConfig();
  }, []);

  const saveConfig = async (baseUrl: string, apiKey: string, remember: boolean) => {
    try {
      setAdminConfig({ baseUrl, apiKey });
      await adminApi.healthCheck();
      
      if (remember) {
        setStorage(STORAGE_KEY_BASE_URL, baseUrl);
        setStorage(STORAGE_KEY_API_KEY, apiKey);
      } else {
        setStorage(STORAGE_KEY_BASE_URL, baseUrl);
        removeStorage(STORAGE_KEY_API_KEY);
      }
      
      setIsConfigured(true);
      return true;
    } catch (err) {
      clearAdminConfig();
      return false;
    }
  };

  const clearConfig = () => {
    clearAdminConfig();
    removeStorage(STORAGE_KEY_API_KEY);
    setIsConfigured(false);
  };

  return (
    <AdminKeyContext.Provider value={{ isConfigured, isChecking, saveConfig, clearConfig }}>
      {children}
    </AdminKeyContext.Provider>
  );
}

export function useAdminKey() {
  const context = useContext(AdminKeyContext);
  if (!context) {
    throw new Error('useAdminKey must be used within an AdminKeyProvider');
  }
  return context;
}
