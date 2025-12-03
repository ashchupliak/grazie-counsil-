import React, { createContext, useContext, useEffect, useState } from 'react';
import type { TokenConfig, TokenValidationResult, Environment, Model } from '../types';
import { GrazieService } from '../services/grazie';

interface AuthContextType {
  tokens: TokenConfig;
  validationResult: TokenValidationResult | null;
  isValidating: boolean;
  isAuthenticated: boolean;
  activeEnvironment: Environment;
  availableModels: Model[];
  setTokens: (tokens: TokenConfig) => Promise<TokenValidationResult>;
  clearTokens: () => void;
  setActiveEnvironment: (env: Environment) => void;
  getGrazieService: () => GrazieService | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_STORAGE_KEY = 'grazie_tokens';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [tokens, setTokensState] = useState<TokenConfig>({
    stagingToken: null,
    productionToken: null,
  });
  const [validationResult, setValidationResult] = useState<TokenValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [activeEnvironment, setActiveEnvironmentState] = useState<Environment>('staging');
  const [availableModels, setAvailableModels] = useState<Model[]>([]);
  const [grazieService, setGrazieService] = useState<GrazieService | null>(null);

  // Load tokens from session storage on mount
  useEffect(() => {
    const stored = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as TokenConfig;
        if (parsed.stagingToken || parsed.productionToken) {
          setTokensState(parsed);
          // Re-validate tokens
          validateAndSetTokens(parsed);
        }
      } catch (e) {
        console.error('Failed to parse stored tokens:', e);
      }
    }
  }, []);

  const validateAndSetTokens = async (newTokens: TokenConfig): Promise<TokenValidationResult> => {
    setIsValidating(true);
    const result: TokenValidationResult = {
      staging: false,
      production: false,
    };

    try {
      // Validate staging token
      if (newTokens.stagingToken) {
        const stagingService = new GrazieService(newTokens.stagingToken, 'staging');
        const stagingValid = await stagingService.validateToken();
        result.staging = stagingValid;

        if (stagingValid) {
          const models = await stagingService.getAvailableModels();
          if (activeEnvironment === 'staging') {
            setAvailableModels(models);
            setGrazieService(stagingService);
          }
        }
      }

      // Validate production token
      if (newTokens.productionToken) {
        const prodService = new GrazieService(newTokens.productionToken, 'production');
        const prodValid = await prodService.validateToken();
        result.production = prodValid;

        if (prodValid) {
          const models = await prodService.getAvailableModels();
          if (activeEnvironment === 'production') {
            setAvailableModels(models);
            setGrazieService(prodService);
          }
        }
      }

      // Store tokens if at least one is valid
      if (result.staging || result.production) {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(newTokens));
        setTokensState(newTokens);
      }

      setValidationResult(result);
      return result;
    } catch (error) {
      const errorResult: TokenValidationResult = {
        staging: false,
        production: false,
        error: error instanceof Error ? error.message : 'Validation failed',
      };
      setValidationResult(errorResult);
      return errorResult;
    } finally {
      setIsValidating(false);
    }
  };

  const setTokens = async (newTokens: TokenConfig): Promise<TokenValidationResult> => {
    return validateAndSetTokens(newTokens);
  };

  const clearTokens = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setTokensState({ stagingToken: null, productionToken: null });
    setValidationResult(null);
    setAvailableModels([]);
    setGrazieService(null);
  };

  const setActiveEnvironment = async (env: Environment) => {
    setActiveEnvironmentState(env);

    const token = env === 'staging' ? tokens.stagingToken : tokens.productionToken;
    if (token) {
      const service = new GrazieService(token, env);
      const valid = await service.validateToken();
      if (valid) {
        const models = await service.getAvailableModels();
        setAvailableModels(models);
        setGrazieService(service);
      }
    }
  };

  const getGrazieService = () => grazieService;

  const isAuthenticated = validationResult !== null &&
    (validationResult.staging || validationResult.production);

  return (
    <AuthContext.Provider
      value={{
        tokens,
        validationResult,
        isValidating,
        isAuthenticated,
        activeEnvironment,
        availableModels,
        setTokens,
        clearTokens,
        setActiveEnvironment,
        getGrazieService,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
