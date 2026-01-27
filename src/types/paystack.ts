// Paystack InlineJS Types
// Note: Window.PaystackPop is declared in paystack-window.d.ts

export interface PaystackOptions {
  key: string;
  email: string;
  amount: number;
  currency?: string;
  channels?: string[];
  metadata?: Record<string, any>;
  onSuccess?: (transaction: PaystackTransaction) => void;
  onLoad?: (response: PaystackLoadResponse) => void;
  onCancel?: () => void;
  onError?: (error: PaystackError) => void;
}

export interface PaystackTransaction {
  reference: string;
  trans: string;
  status: string;
  message: string;
  transaction: string;
  trxref: string;
}

export interface PaystackLoadResponse {
  id: string;
  accessCode: string;
  customer: {
    email: string;
    phone?: string;
    name?: string;
  };
}

export interface PaystackError {
  message: string;
}

export interface PaystackPop {
  newTransaction: (options: PaystackOptions) => void;
  checkout: (options: PaystackOptions) => Promise<void>;
  resumeTransaction: (accessCode: string) => void;
  cancelTransaction: (id: string) => void;
  preloadTransaction: (options: PaystackOptions) => () => void;
}
