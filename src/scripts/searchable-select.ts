export interface SearchableOption {
	code: string;
	label: string;
	searchText: string;
}

export interface SearchableSelectConfig {
	container: HTMLElement;
	options: SearchableOption[];
	hiddenInput: HTMLInputElement;
	textInput: HTMLInputElement;
	listbox: HTMLUListElement;
	emptyText: string;
	getExcludedCodes?: () => Set<string>;
	onSelect?: (code: string) => void;
}

export interface SearchableSelectInstance {
	setValue: (code: string) => void;
	clear: () => void;
	refresh: () => void;
}

export function createSearchableSelect(config: SearchableSelectConfig): SearchableSelectInstance {
	const {
		container,
		options,
		hiddenInput,
		textInput,
		listbox,
		emptyText,
		getExcludedCodes,
		onSelect,
	} = config;

	const optionByCode = new Map(options.map((opt) => [opt.code, opt]));
	let filtered: SearchableOption[] = [];
	let activeIndex = -1;
	let isOpen = false;

	function getVisibleOptions(query: string): SearchableOption[] {
		const excluded = getExcludedCodes?.();
		const q = query.trim().toLowerCase();
		const matches: SearchableOption[] = [];
		for (const opt of options) {
			if (excluded?.has(opt.code) && opt.code !== hiddenInput.value) continue;
			if (!q || opt.searchText.includes(q)) {
				matches.push(opt);
				if (matches.length >= 60) break;
			}
		}
		return matches;
	}

	function renderList() {
		filtered = getVisibleOptions(textInput.value);
		listbox.innerHTML = '';
		activeIndex = -1;

		if (filtered.length === 0) {
			const emptyItem = document.createElement('li');
			emptyItem.className = 'collaborate-combobox__empty';
			emptyItem.setAttribute('role', 'presentation');
			emptyItem.textContent = emptyText;
			listbox.appendChild(emptyItem);
			textInput.removeAttribute('aria-activedescendant');
			return;
		}

		filtered.forEach((opt, idx) => {
			const li = document.createElement('li');
			li.id = `${listbox.id}-opt-${idx}`;
			li.className = 'collaborate-combobox__option';
			li.setAttribute('role', 'option');
			li.dataset.code = opt.code;
			const isSelected = opt.code === hiddenInput.value;
			li.setAttribute('aria-selected', isSelected ? 'true' : 'false');
			if (isSelected) {
				activeIndex = idx;
				li.classList.add('is-active');
			}
			li.textContent = opt.label;
			li.addEventListener('mousedown', (event) => {
				event.preventDefault();
				selectOption(opt);
			});
			listbox.appendChild(li);
		});

		if (activeIndex >= 0) {
			const activeEl = listbox.children[activeIndex] as HTMLElement | undefined;
			if (activeEl) {
				textInput.setAttribute('aria-activedescendant', activeEl.id);
			}
		} else {
			textInput.removeAttribute('aria-activedescendant');
		}
	}

	function open() {
		if (isOpen) return;
		isOpen = true;
		renderList();
		listbox.hidden = false;
		textInput.setAttribute('aria-expanded', 'true');
	}

	function close() {
		if (!isOpen) return;
		isOpen = false;
		listbox.hidden = true;
		textInput.setAttribute('aria-expanded', 'false');
		textInput.removeAttribute('aria-activedescendant');
		activeIndex = -1;
	}

	function setActive(index: number) {
		if (filtered.length === 0) return;
		const prev = listbox.children[activeIndex] as HTMLElement | undefined;
		if (prev) prev.classList.remove('is-active');

		activeIndex = (index + filtered.length) % filtered.length;
		const next = listbox.children[activeIndex] as HTMLElement | undefined;
		if (next) {
			next.classList.add('is-active');
			textInput.setAttribute('aria-activedescendant', next.id);
			next.scrollIntoView({ block: 'nearest' });
		}
	}

	function selectOption(opt: SearchableOption) {
		hiddenInput.value = opt.code;
		textInput.value = opt.label;
		close();
		hiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
		textInput.dispatchEvent(new Event('change', { bubbles: true }));
		onSelect?.(opt.code);
	}

	function clear() {
		hiddenInput.value = '';
		textInput.value = '';
		close();
		hiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
		onSelect?.('');
	}

	function setValue(code: string) {
		const opt = optionByCode.get(code);
		if (opt) {
			hiddenInput.value = opt.code;
			textInput.value = opt.label;
		} else {
			hiddenInput.value = '';
			textInput.value = '';
		}
	}

	textInput.addEventListener('focus', () => {
		open();
	});

	textInput.addEventListener('input', () => {
		const currentLabel = optionByCode.get(hiddenInput.value)?.label ?? '';
		if (textInput.value !== currentLabel) {
			hiddenInput.value = '';
		}
		if (!isOpen) open();
		else renderList();
	});

	textInput.addEventListener('keydown', (event) => {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			if (!isOpen) open();
			else setActive(activeIndex + 1);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			if (!isOpen) open();
			else setActive(activeIndex <= 0 ? filtered.length - 1 : activeIndex - 1);
		} else if (event.key === 'Enter') {
			if (isOpen && activeIndex >= 0 && filtered[activeIndex]) {
				event.preventDefault();
				selectOption(filtered[activeIndex]);
			}
		} else if (event.key === 'Escape') {
			if (isOpen) {
				event.preventDefault();
				close();
			}
		}
	});

	textInput.addEventListener('blur', () => {
		window.setTimeout(() => {
			if (!container.contains(document.activeElement)) {
				const matched = options.find(
					(opt) => opt.label.toLowerCase() === textInput.value.trim().toLowerCase(),
				);
				if (matched && !getExcludedCodes?.().has(matched.code)) {
					hiddenInput.value = matched.code;
					textInput.value = matched.label;
				} else if (!hiddenInput.value && textInput.value.trim() === '') {
					hiddenInput.value = '';
				}
				close();
			}
		}, 120);
	});

	const toggleBtn = container.querySelector<HTMLButtonElement>('[data-combobox-toggle]');
	toggleBtn?.addEventListener('click', () => {
		if (isOpen) close();
		else {
			textInput.focus();
			open();
		}
	});

	const clearBtn = container.querySelector<HTMLButtonElement>('[data-combobox-clear]');
	clearBtn?.addEventListener('click', () => {
		clear();
		textInput.focus();
	});

	return {
		setValue,
		clear,
		refresh: () => {
			if (isOpen) renderList();
		},
	};
}
