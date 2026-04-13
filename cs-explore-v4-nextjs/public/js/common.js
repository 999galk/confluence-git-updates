var fi = fi || {};
fi.common = fi.common || {};

(function ($, common) {
    const sessionCache = {};

    // #region Public functions
    common.sendPostRequest = async function (endpoint, data, authType, authValue) {
        try {
            const headers = {
                "Content-Type": "application/json",
            };

            if (authType && authValue) {
                if (authType.toLowerCase() === "authorization") {
                    headers["Authorization"] = `Bearer ${authValue}`;
                } else if (authType.toLowerCase() === "cookie") {
                    headers["Cookie"] = authValue;
                } else {
                    throw new Error(`Unsupported authType: ${authType}`);
                }
            }

            const response = await fetch(endpoint, {
                method: "POST",
                headers,
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                throw new Error("Network response was not ok");
            }

            const contentType = response.headers.get("content-type") || "";

            // Infer response format
            if (contentType.includes("application/json")) {
                return await response.json();
            } else {
                return await response.text();
            }
        } catch (error) {
            console.error("Error:", error);
            return null;
        }
    };


    common.saveToSession = function (key, value) {
        sessionCache[key] = value; // Update in-memory cache

        openDatabase().then((db) => {
            const transaction = db.transaction("SessionStore", "readwrite");
            const store = transaction.objectStore("SessionStore");
            store.put({ key, value });
        });
    };

    common.getFromSession = function (key) {
        return sessionCache[key] || null;
    };

    common.loadCacheFromIndexedDB = async () => {
        const db = await openDatabase();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction("SessionStore", "readonly");
            const store = transaction.objectStore("SessionStore");
            const request = store.openCursor();

            request.onsuccess = function (event) {
                const cursor = event.target.result;
                if (cursor) {
                    sessionCache[cursor.key] = cursor.value.value;
                    cursor.continue();
                } else {
                    resolve();
                }
            };

            request.onerror = (event) => reject(`Cache load error: ${event.target.errorCode}`);
        });
    };

    common.processBinaryString = function (inputString) {
        // Convert binary string to Uint8Array
        const uint8Array = binaryStringToUint8Array(inputString);

        // Unzip the Uint8Array
        const uint8Array2 = unzipString(uint8Array);

        // Convert Uint8Array to decoded string
        const decodedString = uint8ArrayToString(uint8Array2);

        // Parse and return the JSON object
        return JSON.parse(decodedString);
    };
    //#endregion

    // #region Private functions
    const openDatabase = () => {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open("SessionDataDB", 1);

            request.onupgradeneeded = function (event) {
                const db = event.target.result;
                if (!db.objectStoreNames.contains("SessionStore")) {
                    db.createObjectStore("SessionStore", { keyPath: "key" });
                }
            };

            request.onsuccess = function (event) {
                resolve(event.target.result);
            };

            request.onerror = function (event) {
                reject(`Database error: ${event.target.errorCode}`);
            };
        });
    };

    // #region Pako functions
    function uint8ArrayToString(uint8Array) {
        const decoder = new TextDecoder("utf-8");
        const decodedString = decoder.decode(uint8Array);

        return decodedString;
    }

    function unzipString(uint8Array) {
        const decompressedData = pako.inflate(uint8Array);
        return decompressedData;
    }

    function binaryStringToUint8Array(binaryString) {
        const uint8Array = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            uint8Array[i] = binaryString.charCodeAt(i);
        }
        return uint8Array;
    }
    // #endregion
    //#endregion
})(jQuery, fi.common);