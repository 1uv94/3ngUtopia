(function () {
  var DB_NAME = 'utopia-english-study';
  var DB_VERSION = 1;
  var STORE = 'appState';
  var KEY = 'primary';
  var memoryFallback = null;

  function openDatabase() {
    return new Promise(function (resolve, reject) {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB is not available'));
        return;
      }
      var request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = function () {
        var db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error || new Error('Could not open local database')); };
      request.onblocked = function () { reject(new Error('Database upgrade is blocked')); };
    });
  }

  function freshState() {
    return {
      id: KEY,
      goal: 5,
      wordStates: {},
      daily: {},
      customWords: [],
      theme: 'light',
      palette: 'rose',
      fontScale: 1,
      avatarData: '',
      userName: '默认用户',
      sessionStartedAt: null,
      sessionElapsedMs: 0,
      lastVisited: new Date().toISOString()
    };
  }

  function read() {
    return openDatabase().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readonly');
        var request = tx.objectStore(STORE).get(KEY);
        request.onsuccess = function () {
          var value = request.result || freshState();
          db.close();
          resolve(value);
        };
        request.onerror = function () { db.close(); reject(request.error); };
      });
    }).catch(function () {
      try {
        var saved = localStorage.getItem('utopia-english-study');
        memoryFallback = saved ? JSON.parse(saved) : (memoryFallback || freshState());
      } catch (error) {
        memoryFallback = memoryFallback || freshState();
      }
      return memoryFallback;
    });
  }

  function write(state) {
    state.lastVisited = new Date().toISOString();
    return openDatabase().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(Object.assign({ id: KEY }, state));
        tx.oncomplete = function () { db.close(); resolve(true); };
        tx.onerror = function () { db.close(); reject(tx.error); };
        tx.onabort = function () { db.close(); reject(tx.error); };
      });
    }).catch(function () {
      memoryFallback = state;
      try { localStorage.setItem('utopia-english-study', JSON.stringify(state)); } catch (error) {}
      return false;
    });
  }

  window.UtopiaDB = { read: read, write: write, freshState: freshState };
})();
