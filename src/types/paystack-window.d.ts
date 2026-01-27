// Paystack InlineJS Window Type Declarations
declare global {
  interface Window {
    PaystackPop: {
      new (): PaystackPopInstance;
    };
  }
}

export interface PaystackPopInstance {
  newTransaction: (options: PaystackTransactionOptions) => void;
  checkout: (options: PaystackTransactionOptions) => Promise<void>;
  resumeTransaction: (accessCode: string) => void;
  cancelTransaction: (id: string) => void;
  preloadTransaction: (options: PaystackTransactionOptions) => () => void;
}

export interface PaystackTransactionOptions {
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

export {};
