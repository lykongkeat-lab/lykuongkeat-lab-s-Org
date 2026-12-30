import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getSiteSettings, readCachedGeneralSettings, writeCachedGeneralSettings } from './api';

const SiteSettingsContext = createContext({
  settings: null,
  loading: true,
  refreshSettings: async () => null,
  applySettings: () => {},
});

export function SiteSettingsProvider({ children }) {
  // Synchronously hydrate from localStorage so opening a new tab immediately renders
  // the real profile photo, name, and branding without any placeholder flash.
  const [settings, setSettings] = useState(() => readCachedGeneralSettings());
  const [loading, setLoading] = useState(() => readCachedGeneralSettings() === null);

  const refreshSettings = useCallback(async ({ force = false } = {}) => {
    try {
      const fresh = await getSiteSettings('general', { force });
      if (fresh) {
        setSettings(fresh);
        writeCachedGeneralSettings(fresh);
      }
      return fresh;
    } catch (err) {
      console.error('Failed to refresh site settings:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const applySettings = useCallback((nextSettings) => {
    if (!nextSettings) return;
    setSettings(nextSettings);
    writeCachedGeneralSettings(nextSettings);
  }, []);

  useEffect(() => {
    let mounted = true;
    getSiteSettings('general')
      .then((fresh) => {
        if (!mounted) return;
        if (fresh) {
          setSettings(fresh);
          writeCachedGeneralSettings(fresh);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    // Keep open tabs in sync when profile/settings are updated in another tab.
    const handleStorage = (event) => {
      if (event.key === 'site_settings_general_v1' && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (parsed && typeof parsed === 'object') {
            setSettings(parsed);
          }
        } catch {
          // Ignore malformed storage data
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      mounted = false;
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const value = useMemo(
    () => ({ settings, loading, refreshSettings, applySettings }),
    [settings, loading, refreshSettings, applySettings]
  );

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
