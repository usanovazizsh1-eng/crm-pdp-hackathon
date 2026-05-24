import type { ActivityRequest } from "./mock-data";

const DB_NAME = "pdp-grant-monitoring";
const DB_VERSION = 1;
const STORE_NAME = "appData";
const ACTIVITY_REQUESTS_RECORD_ID = "activityRequests";

type ActivityRequestsRecord = {
  id: string;
  requests: ActivityRequest[];
};

function supportsIndexedDb() {
  return typeof window !== "undefined" && "indexedDB" in window;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function waitForRequest<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function waitForTransaction(transaction: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  handler: (store: IDBObjectStore) => Promise<T>,
) {
  const database = await openDatabase();

  try {
    const transaction = database.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    const result = await handler(store);
    await waitForTransaction(transaction);
    return result;
  } finally {
    database.close();
  }
}

export async function loadActivityRequestsFromIndexedDb(): Promise<ActivityRequest[] | null> {
  if (!supportsIndexedDb()) {
    return null;
  }

  try {
    return await withStore("readonly", async (store) => {
      const record = await waitForRequest(
        store.get(ACTIVITY_REQUESTS_RECORD_ID) as IDBRequest<ActivityRequestsRecord | undefined>,
      );

      return record?.requests ?? null;
    });
  } catch {
    return null;
  }
}

export async function saveActivityRequestsToIndexedDb(requests: ActivityRequest[]) {
  if (!supportsIndexedDb()) {
    return false;
  }

  try {
    await withStore("readwrite", async (store) => {
      store.put({
        id: ACTIVITY_REQUESTS_RECORD_ID,
        requests,
      } satisfies ActivityRequestsRecord);

      return undefined;
    });

    return true;
  } catch {
    return false;
  }
}
