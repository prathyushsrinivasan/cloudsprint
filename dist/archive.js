/* Full immutable attempts live outside the small cross-tab workspace record. */
(() => {
  'use strict';
  const PREFIX = 'cloudsprint.attempt.';
  let opening;
  function open() {
    if (!opening) opening = new Promise((resolve,reject) => {
      if (!window.indexedDB) {reject(new Error('IndexedDB unavailable'));return;}
      const request = indexedDB.open('cloudsprint-history',1);
      request.onupgradeneeded = () => request.result.createObjectStore('attempts',{keyPath:'id'});
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('History database is blocked by another tab'));
    });
    return opening;
  }
  async function write(attempt) {
    const snapshot = JSON.parse(JSON.stringify(attempt));
    try {
      const db = await open();
      await new Promise((resolve,reject) => {
        const tx = db.transaction('attempts','readwrite');
        const store = tx.objectStore('attempts'), request = store.get(snapshot.id);
        request.onsuccess = () => {if(!request.result)store.add(snapshot);};
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('History transaction aborted'));
      });
    } catch (error) {
      // A quota or private-mode failure is surfaced if both stores fail.
      if (!localStorage.getItem(PREFIX+snapshot.id)) localStorage.setItem(PREFIX+snapshot.id,JSON.stringify(snapshot));
    }
  }
  async function get(id) {
    try {
      const db = await open();
      const value = await new Promise((resolve,reject) => {
        const request = db.transaction('attempts').objectStore('attempts').get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      if(value)return value;
    } catch {}
    return JSON.parse(localStorage.getItem(PREFIX+id)||'null');
  }
  async function all() {
    const values = new Map();
    try {
      const db = await open();
      const rows = await new Promise((resolve,reject) => {
        const request=db.transaction('attempts').objectStore('attempts').getAll();
        request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
      });
      for(const row of rows)values.set(row.id,row);
    } catch {}
    for(let i=0;i<localStorage.length;i++) {
      const key=localStorage.key(i);
      if(key.startsWith(PREFIX)){const row=JSON.parse(localStorage.getItem(key));values.set(row.id,row);}
    }
    return [...values.values()];
  }
  async function clear() {
    try {
      const db=await open();
      await new Promise((resolve,reject)=>{const tx=db.transaction('attempts','readwrite');tx.objectStore('attempts').clear();tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
    } catch(error) {if(window.indexedDB)throw error;}
    for(const key of Object.keys(localStorage))if(key.startsWith(PREFIX))localStorage.removeItem(key);
  }
  window.CloudSprintArchive = {write,get,all,clear};
})();
