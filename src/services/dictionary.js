(function () {
  'use strict';
  var cache = new Map();
  var endpoint = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

  function americanAudio(word) {
    var normalized = String(word || '').trim().toLowerCase();
    if (!/^[a-z]+(?:-[a-z]+)?$/.test(normalized)) return Promise.resolve(null);
    if (cache.has(normalized)) return Promise.resolve(cache.get(normalized));
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 4500);
    return fetch(endpoint + encodeURIComponent(normalized), { signal: controller.signal })
      .then(function (response) {
        if (!response.ok) throw new Error('Dictionary audio is unavailable');
        return response.json();
      })
      .then(function (entries) {
        var candidates = [];
        (Array.isArray(entries) ? entries : []).forEach(function (entry) {
          (entry.phonetics || []).forEach(function (phonetic) {
            var audio = String(phonetic.audio || '');
            if (!audio) return;
            if (audio.indexOf('//') === 0) audio = 'https:' + audio;
            var lower = audio.toLowerCase();
            if (/(?:-uk|_uk|--uk|-gb|_gb|--gb|-au|_au|--au)/.test(lower)) return;
            candidates.push({ audio: audio, us: /(?:-us|_us|--us)/.test(lower) });
          });
        });
        candidates.sort(function (a, b) { return Number(b.us) - Number(a.us); });
        var url = candidates.length ? candidates[0].audio : null;
        cache.set(normalized, url);
        return url;
      })
      .catch(function () {
        cache.set(normalized, null);
        return null;
      })
      .then(function (value) {
        clearTimeout(timeout);
        return value;
      });
  }

  window.UtopiaDictionary = { americanAudio: americanAudio };
})();
