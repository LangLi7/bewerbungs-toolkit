(() => {
  'use strict';

  // RAV/ALV work-efforts form filler.
  // Paste into the DevTools console on an open https://www.arbeit.swiss ... /work-efforts/create page
  // while logged in. The script fills one application, asks for confirmation, clicks "Speichern",
  // then continues with the next one. Progress is stored in localStorage so a page reload can resume.

  // Entries are NOT embedded here. They are loaded from an external JSON source:
  // 1) window.RAV_ENTRIES (array or JSON string),
  // 2) window.RAV_ENTRIES_URL or http://127.0.0.1:8765/rav_entries.json,
  // 3) localStorage cache (alv-rav-entries-v1) from an earlier run.

  const normalizeEntry = (entry) => ({
    date: entry.date ?? '21.12.2026',
    company: entry.company ?? entry.companyName ?? '',
    street: entry.street ?? '',
    houseNumber: entry.houseNumber ?? '',
    zipCity: entry.zipCity ?? [entry.zip ?? entry.plz ?? '', entry.city ?? entry.ort ?? ''].filter(Boolean).join(' ').trim(),
    contactPerson: entry.contactPerson ?? '',
    email: entry.email ?? '',
    occupation: entry.occupation ?? entry.jobTitle ?? 'Praktikum IT / Informatik (80 %)',
    workload: entry.workload === 'FULLTIME' ? 'FULLTIME' : 'PARTTIME',
    electronic: entry.electronic !== false,
    appliedThroughRav: entry.appliedThroughRav === true
  });
  let ENTRIES = [];
  const STATE_KEY = 'alv-rav-work-efforts-v1';
  const AUTO_SAVE = true; // false = only fill the current entry, do not click save
  const STEP_DELAY_MS = 180;
  const SEL = {
    formMarker: '[alvformcontrolname="occupation"] input, #alv-input-field-portal\.global\.job-title-1',
    electronic: 'input[id*="apply-channel.electronic"]',
    noRav: 'alv-radio-button[alvformcontrolname="appliedThroughRav"]',
    workload: 'alv-radio-button[alvformcontrolname="workload"]',
    statusPending: 'input[id$="-PENDING"]',
    interview: 'input[id="alv-checkbox-1"]',
    createLink: 'a.add-work-effort-button, a[href$="/work-efforts/create"]'
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const log = (...args) => console.log('[RAV-Filler]', ...args);

  const state = (() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STATE_KEY) || 'null');
      if (parsed && Number.isInteger(parsed.index) && parsed.index >= 0) return parsed;
    } catch (_) {}
    return { index: 0 };
  })();
  const saveState = () => localStorage.setItem(STATE_KEY, JSON.stringify(state));
  window.__ravFillerReset = () => { state.index = 0; saveState(); };
  window.__ravFillerSetIndex = (index) => {
    const value = Number(index);
    if (Number.isInteger(value) && value >= 0) { state.index = value; saveState(); }
  };

  const visible = (el) => {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
  };

  const field = (name) => document.querySelector(
    '[alvformcontrolname="' + name + '"] input, [formcontrolname="' + name + '"] input'
  );

  const nativeSetValue = (el, value) => {
    if (!el) throw new Error('Input not found');
    const proto = Object.getPrototypeOf(el);
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'value')
      || Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (document.activeElement !== el) el.focus();
    if (descriptor && descriptor.set) descriptor.set.call(el, value);
    else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  };

  const fillInput = (name, value) => {
    const el = field(name);
    if (!el) throw new Error('Input not found: ' + name);
    nativeSetValue(el, value);
  };

  const clickControl = (el, labelText) => {
    if (!el) {
      const label = [...document.querySelectorAll('label')]
        .find((node) => node.textContent.trim() === labelText);
      if (!label) throw new Error('Control not found: ' + labelText);
      const target = label.htmlFor ? document.getElementById(label.htmlFor) : label.querySelector('input');
      if (!target) throw new Error('Control not found: ' + labelText);
      el = target;
    }
    if (el.type === 'checkbox' || el.type === 'radio') {
      if (!el.checked) el.click();
    } else {
      el.click();
    }
  };

  const clickRadioInGroup = (groupSelector, labelText) => {
    const scope = document.querySelector(groupSelector) || document;
    const label = [...scope.querySelectorAll('label')]
      .find((node) => node.textContent.trim() === labelText);
    if (!label) throw new Error('Radio option not found: ' + labelText);
    const target = label.htmlFor ? document.getElementById(label.htmlFor) : label.querySelector('input');
    if (!target) throw new Error('Radio option not found: ' + labelText);
    if (!target.checked) target.click();
  };

  const waitFor = async (predicate, timeoutMs = 15000, intervalMs = 200) => {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      try { if (predicate()) return true; } catch (_) {}
      await sleep(intervalMs);
    }
    return false;
  };

  const selectCountrySwitzerland = () => {
    const select = document.querySelector('[alvformcontrolname="countryIsoCode"] select')
      || document.querySelector('#alv-select-home\.tools\.job-publication\.company\.country-1');
    if (!select) throw new Error('Country select not found');
    const option = [...select.options].find((opt) => opt.textContent.trim() === 'Schweiz')
      || [...select.options].find((opt) => /\bCH\b/.test(opt.value));
    if (!option) throw new Error('Country option Schweiz not found');
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(select, option.value);
    select.dispatchEvent(new Event('change', { bubbles: true }));
  };

  const selectZipCity = async (zipCity) => {
    const input = document.querySelector('alv-zip-city-input input[role="combobox"], input[role="combobox"]')
      || document.getElementById('alv-single-typeahead-plz-/-ort-1');
    if (!input) throw new Error('PLZ/Ort input not found');

    const parts = zipCity.trim().split(/\s+/);
    const plz = parts.shift() || zipCity;
    const cityPart = parts.join(' ');

    const setValue = (value) => {
      const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value')
        || Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      if (descriptor && descriptor.set) descriptor.set.call(input, value);
      else input.value = value;
    };

    const findOptions = () => {
      const selector = [
        'ngb-typeahead-window [role="option"]',
        'ngb-typeahead-window button.dropdown-item',
        '[role="option"].dropdown-item',
        '[role="option"]'
      ].join(',');
      return [...document.querySelectorAll(selector)].filter((el) => {
        if (!visible(el)) return false;
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
        return text.includes(plz) && (!cityPart || text.toLowerCase().includes(cityPart.toLowerCase()));
      });
    };

    // Type character by character without dispatching blur events.
    // A blur between characters closes the ng-bootstrap typeahead window and the
    // suggestion list never appears. Slow typing is what the typeahead expects.
    const typeSlowly = async (text, delayMs) => {
      input.focus();
      if (input.value) {
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
        setValue('');
        input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
        input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Backspace', bubbles: true }));
        await sleep(220);
      }
      input.focus();
      await sleep(120);
      for (const ch of text) {
        input.focus();
        input.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true }));
        setValue((input.value || '') + ch);
        input.dispatchEvent(new InputEvent('input', {
          bubbles: true,
          data: ch,
          inputType: 'insertText'
        }));
        input.dispatchEvent(new KeyboardEvent('keyup', { key: ch, bubbles: true }));
        await sleep(delayMs);
      }
    };

    let picked = false;
    // Try a few timings. 220 ms mimics slow manual typing and is the most reliable.
    for (const delayMs of [220, 350, 160]) {
      if (picked) break;
      await typeSlowly(plz, delayMs);

      // NgbTypeahead debounces input; wait for the dropdown and poll for options.
      const deadline = Date.now() + 4000;
      while (Date.now() < deadline && !picked) {
        const options = findOptions();
        if (options.length) {
          const target = options.find((el) =>
            (el.textContent || '').toLowerCase().includes(cityPart.toLowerCase())
          ) || options[0];
          target.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
          target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
          target.click();
          await sleep(400);
          const chosen = (input.value || '').toLowerCase();
          picked = chosen.includes((cityPart || plz).toLowerCase()) && chosen.includes(plz.toLowerCase());
          if (!picked) {
            input.focus();
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
            await sleep(150);
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            await sleep(400);
            const afterKeys = (input.value || '').toLowerCase();
            picked = afterKeys.includes((cityPart || plz).toLowerCase()) && afterKeys.includes(plz.toLowerCase());
          }
          if (picked) break;
        }
        await sleep(150);
      }
    }

    if (!picked) {
      log('Could not auto-select PLZ/Ort "' + zipCity + '". Please choose it from the dropdown manually.');
      const done = await waitFor(() => {
        const value = (input.value || '').toLowerCase();
        return value.includes(plz.toLowerCase()) && (!cityPart || value.includes(cityPart.toLowerCase()));
      }, 180000, 500);
      if (!done) throw new Error('PLZ/Ort was not selected: ' + zipCity);
    }

    const finalValue = (input.value || '').trim();
    if (!finalValue.includes(plz) || (cityPart && !finalValue.toLowerCase().includes(cityPart.toLowerCase()))) {
      throw new Error('PLZ/Ort selection did not stick (expected "' + zipCity + '", got "' + finalValue + '").');
    }
    await sleep(STEP_DELAY_MS);
  };

  const fillEntry = async (entry) => {
    if (!(await waitFor(() => field('occupation'), 15000))) {
      throw new Error('Work-efforts form not found. Open /work-efforts/create and run the script again.');
    }

    nativeSetValue(field('date'), entry.date);
    await sleep(STEP_DELAY_MS);

    clickControl(document.querySelector(SEL.electronic), 'Elektronisch');
    fillInput('companyName', entry.company);
    fillInput('street', entry.street);
    fillInput('houseNumber', entry.houseNumber);
    selectCountrySwitzerland();
    fillInput('contactPerson', entry.contactPerson);
    fillInput('email', entry.email);
    fillInput('occupation', entry.occupation);

    clickRadioInGroup(SEL.noRav, 'Nein');
    clickRadioInGroup(SEL.workload, entry.workload === 'FULLTIME' ? 'Vollzeit' : 'Teilzeit');
    clickControl(document.querySelector(SEL.statusPending), 'Noch offen');
    const interview = document.querySelector(SEL.interview);
    if (interview && interview.checked) interview.click();

    await sleep(STEP_DELAY_MS);
    await selectZipCity(entry.zipCity);
    await sleep(STEP_DELAY_MS);

    const company = field('companyName');
    const occupation = field('occupation');
    const problems = [];
    if (!company || !company.value.trim()) problems.push('Unternehmen');
    if (!occupation || !occupation.value.trim()) problems.push('Stellenbezeichnung');
    if (!document.querySelector(SEL.electronic)?.checked) problems.push('Elektronisch');
    if (problems.length) throw new Error('Missing fields after fill: ' + problems.join(', '));
  };

  const saveButton = () => [...document.querySelectorAll('form button[type="submit"]')]
    .find((button) => visible(button));

  const findButton = (text) => [...document.querySelectorAll('button')]
    .find((button) => visible(button) && (button.textContent || '').replace(/\s+/g, ' ').trim().includes(text));

  const loadEntries = async () => {
    let raw = window.RAV_ENTRIES;
    if (raw == null) {
      const url = window.RAV_ENTRIES_URL || 'http://127.0.0.1:8765/rav_entries.json';
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (response.ok) {
          raw = await response.text();
          log('Loaded entries from ' + url);
        } else {
          log('Entry source ' + url + ' returned HTTP ' + response.status + ' – trying cache.');
        }
      } catch (error) {
        log('Could not fetch ' + url + ' – trying cached entries. (' + error.message + ')');
      }
    }
    if (raw == null) {
      const cached = localStorage.getItem('alv-rav-entries-v1');
      if (cached) {
        raw = cached;
        log('Loaded entries from localStorage cache.');
      }
    }
    if (raw == null) {
      // Last resort without a local server: paste the contents of rav_entries.json once.
      const pasted = window.prompt('Keine Einträge gefunden. Bitte den Inhalt von rav_entries.json einfügen:');
      if (pasted && pasted.trim()) raw = pasted.trim();
    }
    if (raw == null) {
      throw new Error('No entries found. Set window.RAV_ENTRIES, paste rav_entries.json, or start rav_entries_server.mjs.');
    }
    if (typeof raw === 'string') raw = JSON.parse(raw);
    if (!Array.isArray(raw) || raw.length === 0) throw new Error('Entries JSON is empty or not an array.');
    localStorage.setItem('alv-rav-entries-v1', JSON.stringify(raw));
    return raw.map(normalizeEntry);
  };

  (async () => {
    ENTRIES = await loadEntries();
    log('Entries: ' + ENTRIES.length + ', starting at index ' + state.index);
    while (state.index < ENTRIES.length) {
      const entry = ENTRIES[state.index];

      if (!field('occupation')) {
        const link = document.querySelector(SEL.createLink);
        if (link) {
          link.click();
          await sleep(900);
        }
      }

      await fillEntry(entry);
      log('Filled ' + (state.index + 1) + '/' + ENTRIES.length + ': ' + entry.company + ' – ' + entry.occupation);

      if (!AUTO_SAVE) {
        log('AUTO_SAVE is false. Review the form and click "Speichern" manually.');
        return;
      }

      const ok = window.confirm(
        'Eintrag ' + (state.index + 1) + '/' + ENTRIES.length + ' speichern?\n\n' +
        entry.company + '\n' + entry.street + ' ' + entry.houseNumber + ', ' + entry.zipCity + '\n' +
        entry.occupation + '\n' + entry.date
      );
      if (!ok) {
        log('Stopped by user at index ' + state.index);
        return;
      }

      const button = saveButton();
      if (!button) throw new Error('Save button not found');
      if (button.disabled) await waitFor(() => !button.disabled, 5000);

      const previousIndex = state.index;
      state.index = previousIndex + 1;
      saveState();
      button.click();

      // A successful save shows a modal with "Weitere erfassen" and "Zur Übersicht";
      // the form stays in the DOM behind it.
      const gotModal = await waitFor(() => !!findButton('Weitere erfassen') || !!findButton('Zur Übersicht'), 20000);
      if (!gotModal) {
        const navigated = await waitFor(() => !field('occupation') || !!document.querySelector(SEL.createLink), 3000);
        if (!navigated) {
          state.index = previousIndex;
          saveState();
          throw new Error('Save confirmation not found. Check validation messages on the form and try again.');
        }
      }
      log('Saved entry ' + (previousIndex + 1) + '. Next index: ' + state.index);

      if (state.index < ENTRIES.length) {
        const moreButton = findButton('Weitere erfassen');
        if (moreButton) {
          moreButton.click();
          await waitFor(() => !findButton('Weitere erfassen'), 10000);
          await sleep(700);
          if (!field('occupation')) {
            const createLink = document.querySelector(SEL.createLink);
            if (createLink) { createLink.click(); await sleep(900); }
          }
        } else {
          const createLink = document.querySelector(SEL.createLink);
          if (createLink && !field('occupation')) { createLink.click(); await sleep(900); }
        }
      } else {
        const overviewButton = findButton('Zur Übersicht');
        if (overviewButton) overviewButton.click();
        log('All entries processed.');
        return;
      }

      if (state.index < ENTRIES.length && !field('occupation')) {
        log('Form not visible (page may have reloaded). Open /work-efforts/create and paste the script again; it resumes at index ' + state.index + '.');
        return;
      }
    }
    log('All entries processed.');
  })().catch((error) => {
    console.error('[RAV-Filler] Stopped:', error);
    window.alert('RAV-Filler stopped: ' + error.message + '\n\nCheck the form and console output.');
  });
})();