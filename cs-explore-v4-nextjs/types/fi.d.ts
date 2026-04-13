// types/fi.d.ts

// Make this a module
export { };

declare global {
  // Declare jQuery symbol
  interface Window {
    $: JQueryStatic;
    flatpickr?: any;
    closeFiltersModal: () => void;
  }

  // FI.common typing
  interface FICommon {
    sendPostRequest: (
      endpoint: string,
      data: any,
      authType: string,
      authValue: string
    ) => Promise<any>;
    saveToSession: (key: string, value: any) => void;
    getFromSession: (key: string) => any;
    loadCacheFromIndexedDB: () => Promise<void>;
    processBinaryString: (input: string) => any;
  }

  interface FIAdoption {
    init: () => void;
  }

  interface FI {
    common?: FICommon;
    adoption?: FIAdoption;
  }

  interface Window {
    fi?: FI;
    AdoptionInit?: () => void;
  }
}
