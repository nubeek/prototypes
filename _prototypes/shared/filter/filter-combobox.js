(function () {
  const filterComboboxes = new Map();

  function normalizeComboboxText(value) {
    return value.trim().toLocaleLowerCase();
  }

  function getComboboxPlaceholder(select) {
    const placeholderOption = Array.from(select.options).find((option) => option.value === "");
    const placeholderText = placeholderOption?.textContent?.trim();

    if (placeholderText) {
      return placeholderText.replace(/\.\.\.$/, "");
    }

    return select.getAttribute("aria-label") || "Select option";
  }

  function getComboboxOptions(select) {
    return Array.from(select.options)
      .filter((option) => option.dataset.comboboxDivider === "true" || option.value !== "")
      .map((option) => ({
        label: option.textContent.trim(),
        value: option.value,
        meta: option.dataset.meta || "",
        logo: option.dataset.logo || "",
        divider: option.dataset.comboboxDivider === "true"
      }));
  }

  function getFranchiseSlug(franchiseName) {
    return String(franchiseName || "")
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/'/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  const franchiseLogoFileOverrides = {
    "Club Pilates Franchise": "club-pilates.jpg",
    "Crunch": "crunch-fitness.jpg",
    "Anytime Fitness": "anytime-fitness.png",
    "F45 Training": "f45-training.svg",
    "OrangeTheory Fitness": "orangetheory.jpg",
    "Crumbl Cookies": "crumbl-cookies.png",
    "The Learning Experience": "the-learning-experience.png",
    "Drybar": "drybar.png",
    "Ace Handyman Services": "ace-handyman-services.png",
    "StretchLab": "stretchlab.png",
    "Mathnasium": "mathnasium.png",
    "MaidPro": "maidpro.png",
    "Wendy's": "wendys.jpg",
    "Chili's": "chilis.png",
    "Papa John's": "papa-johns.png",
    "Five Guys": "five-guys.png",
    "Krispy Kreme": "krispy-kreme.png",
    "Jimmy John's": "jimmy-johns.png",
    "Dunkin'": "dunkin.jpg",
    "Blaze Pizza": "blaze-pizza.png",
    "Outback Steakhouse": "outback-steakhouse.png",
    "Smoothie King": "smoothie-king.png",
    "Starbucks": "starbucks.png",
    "Qdoba": "qdoba.png",
    "Title Boxing Club": "title-boxing-club.jpg",
    "Popeyes Louisiana Kitchen": "popeyes-louisiana-kitchen.jpg",
    "Tropical Smoothie Cafe": "tropical-smoothie-cafe.png",
    "Aussie Pet Mobile": "aussie-pet-mobile.png",
    "Burger King": "burger-king.jpg",
    "Captain D's": "captain-ds.png",
    "Pizza Hut Traditional": "pizza-hut-traditional.png",
    "Taco Bell Traditional": "taco-bell.png",
    "Applebee's": "applebees.png",
    "Buffalo Wild Wings": "buffalo-wild-wings.png",
    "Dave's Hot Chicken": "daves-hot-chicken.png",
    "Denny's": "dennys.png",
    "European Wax Center": "european-wax-center.png",
    "Firehouse Subs": "firehouse-subs.png",
    "IHOP": "ihop.png",
    "Jersey Mike's": "jersey-mikes.png",
    "Massage Envy": "massage-envy.png",
    "Panera Bread": "panera-bread.png",
    "Phenix Salon Suites": "phenix-salon-suites.png",
    "Slim Chicken's": "slim-chickens.png",
    "Tim Hortons": "tim-hortons.png",
    "Arby's": "arbys.png",
    "Baskin-Robbins": "baskin-robbins.png",
    "Charleys Philly Steaks": "charleys-philly-steaks.png",
    "Church's Chicken": "churchs-chicken.png",
    "KFC Non-Traditional": "kfc-non-traditional.png",
    "KFC Traditional": "kfc-traditional.png",
    "Taco John's": "taco-johns.png",
    "Wingstop": "wingstop.png",
    "Snapology": "snapology.png"
  };

  function getFranchiseLogoSrc(franchiseName) {
    const name = String(franchiseName || "").trim();
    const logoFileName = franchiseLogoFileOverrides[name] || `${getFranchiseSlug(name)}.jpg`;
    return `../../assets/logos/franchises/${logoFileName}`;
  }

  function resolveFranchiseLogoUrl(src) {
    if (!src) return "";
    if (typeof window.resolvePublicAssetUrl === "function") {
      return window.resolvePublicAssetUrl(src);
    }
    return src;
  }

  function createFranchiseFilterOptionMark(option) {
    const franchiseName = String(option?.label || "").trim();
    const mark = document.createElement("span");
    const fallback = document.createElement("span");
    const image = document.createElement("img");

    mark.className = "filter-combobox-option-mark";
    mark.setAttribute("aria-hidden", "true");
    fallback.className = "filter-combobox-option-mark-fallback";
    fallback.textContent = franchiseName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
    fallback.hidden = true;
    image.alt = "";
    image.src = resolveFranchiseLogoUrl(option?.logo || getFranchiseLogoSrc(franchiseName));
    image.addEventListener("error", () => {
      image.remove();
      fallback.hidden = false;
    });
    mark.append(fallback, image);
    return mark;
  }

  function createFranchiseeFilterOptionMark(option) {
    const mark = document.createElement("span");
    const fallback = document.createElement("span");
    const logo = String(option?.logo || "").trim();

    mark.className = "filter-combobox-option-mark";
    mark.setAttribute("aria-hidden", "true");
    fallback.className = "filter-combobox-option-mark-fallback is-franchisee-placeholder";
    fallback.hidden = Boolean(logo);
    mark.append(fallback);

    if (!logo) {
      fallback.classList.add("is-visible");
      return mark;
    }

    const image = document.createElement("img");
    image.alt = "";
    image.src = resolveFranchiseLogoUrl(logo);
    image.addEventListener("error", () => {
      image.remove();
      fallback.hidden = false;
      fallback.classList.add("is-visible");
    });
    mark.append(image);
    return mark;
  }

  const categoryIconIds = new Set([
    "business-services",
    "cleaning-maintenance",
    "ecommerce",
    "education-training",
    "fitness",
    "food-beverage",
    "health-wellness",
    "healthcare",
    "home-building-services",
    "pet-services",
    "retail-consumer-services",
    "senior-care",
    "youth-enrichment"
  ]);

  function getCategoryIconSrc(categoryId) {
    const id = String(categoryId || "").trim();
    const file = categoryIconIds.has(id) ? id : "category";
    return `../../assets/icons/categories/${file}.svg`;
  }

  function createCategoryFilterOptionMark(option) {
    const mark = document.createElement("span");
    const image = document.createElement("img");
    const fallbackSrc = resolveFranchiseLogoUrl(getCategoryIconSrc(""));

    mark.className = "filter-combobox-option-mark is-icon";
    mark.setAttribute("aria-hidden", "true");
    image.alt = "";
    image.src = resolveFranchiseLogoUrl(getCategoryIconSrc(option?.value));
    image.addEventListener("error", () => {
      if (image.getAttribute("src") === fallbackSrc) return;
      image.src = fallbackSrc;
    });
    mark.append(image);
    return mark;
  }

  function getFilterSelectValues(select) {
    if (!select) return [];

    return Array.from(select.options)
      .filter((option) => option.value && option.selected)
      .map((option) => option.value);
  }

  function getFilterSelectIncludedValues(select) {
    if (!select) return [];

    return Array.from(select.options)
      .filter((option) => option.value && option.selected && option.dataset.exclude !== "true")
      .map((option) => option.value);
  }

  function getFilterSelectExcludedValues(select) {
    if (!select) return [];

    return Array.from(select.options)
      .filter((option) => option.value && option.selected && option.dataset.exclude === "true")
      .map((option) => option.value);
  }

  function setFilterSelectValues(select, values) {
    if (!select) return;

    const selectedValueSet = new Set(values.map(String));
    Array.from(select.options).forEach((option) => {
      option.selected = Boolean(option.value) && selectedValueSet.has(option.value);
      if (!option.selected) {
        delete option.dataset.exclude;
      }
    });
  }

  function setFilterSelectIncludedExcludedValues(select, includedValues = [], excludedValues = []) {
    if (!select) return;

    const includedValueSet = new Set(includedValues.map(String));
    const excludedValueSet = new Set(excludedValues.map(String));

    Array.from(select.options).forEach((option) => {
      const isIncluded = includedValueSet.has(option.value);
      const isExcluded = excludedValueSet.has(option.value);
      option.selected = Boolean(option.value) && (isIncluded || isExcluded);

      if (isExcluded) {
        option.dataset.exclude = "true";
      } else {
        delete option.dataset.exclude;
      }
    });
  }

  function renderFilterChip({
    label,
    excluded = false,
    allowToggle = false,
    chipClickable = false,
    onToggleExclude,
    onRemove,
    onRecenter,
    datasetKey
  } = {}) {
    const chip = document.createElement("span");
    const chipLabel = document.createElement("span");
    const chipRemove = document.createElement("button");

    chip.className = "filter-combobox-chip";
    chip.classList.toggle("is-excluded", excluded);

    if (onRecenter) {
      chip.classList.add("is-recenterable");
    }

    if (allowToggle && chipClickable) {
      chip.tabIndex = 0;
      chip.setAttribute("role", "button");
      chip.setAttribute("aria-pressed", String(excluded));
      chip.setAttribute(
        "aria-label",
        excluded ? `Include ${label} in results` : `Exclude ${label} from results`
      );
      chip.addEventListener("mousedown", (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      chip.addEventListener("click", (event) => {
        event.stopPropagation();
        onToggleExclude?.();
      });
      chip.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;

        event.preventDefault();
        event.stopPropagation();
        onToggleExclude?.();
      });
    }

    if (allowToggle) {
      const chipToggle = document.createElement("button");
      chipToggle.className = "filter-combobox-chip-toggle";
      chipToggle.type = "button";
      chipToggle.setAttribute("aria-pressed", String(excluded));
      chipToggle.setAttribute(
        "aria-label",
        excluded ? `Include ${label} in results` : `Exclude ${label} from results`
      );
      chipToggle.dataset.tooltip = excluded ? "Include\nin results" : "Exclude\nfrom results";
      chipToggle.addEventListener("mousedown", (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      chipToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        onToggleExclude?.();
      });
      chip.append(chipToggle);
    }

    chipLabel.className = "filter-combobox-chip-label";
    chipLabel.textContent = label;

    if (onRecenter) {
      chipLabel.setAttribute("role", "button");
      chipLabel.tabIndex = 0;
      chipLabel.setAttribute("aria-label", `Recenter map on ${label}`);
      const handleRecenter = (event) => {
        event.stopPropagation();
        onRecenter();
      };
      chipLabel.addEventListener("mousedown", (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      chipLabel.addEventListener("click", handleRecenter);
      chipLabel.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        handleRecenter(event);
      });
    }

    chipRemove.className = "filter-combobox-chip-remove";
    chipRemove.type = "button";
    chipRemove.setAttribute("aria-label", `Remove ${label}`);
    chipRemove.textContent = "×";
    chipRemove.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    if (onRemove) {
      chipRemove.addEventListener("click", (event) => {
        event.stopPropagation();
        onRemove();
      });
      chip.append(chipLabel, chipRemove);
    } else {
      chip.append(chipLabel);
    }

    if (datasetKey) {
      chip.dataset.key = datasetKey;
    }

    return chip;
  }

  function setComboboxOptions(select, options, { placeholder } = {}) {
    if (!select) return;

    const selectedValues = new Set(getFilterSelectValues(select));
    const placeholderText = placeholder || getComboboxPlaceholder(select);

    select.replaceChildren();

    const placeholderOption = document.createElement("option");
    placeholderOption.value = "";
    placeholderOption.textContent = placeholderText.endsWith("...")
      ? placeholderText
      : `${placeholderText}...`;
    select.append(placeholderOption);

    options.forEach((item) => {
      if (item.divider) {
        const dividerOption = document.createElement("option");
        dividerOption.disabled = true;
        dividerOption.dataset.comboboxDivider = "true";
        dividerOption.textContent = "";
        select.append(dividerOption);
        return;
      }

      const { label, value, meta, logo } = item;
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      if (meta) option.dataset.meta = meta;
      if (logo) option.dataset.logo = logo;
      option.selected = selectedValues.has(value);
      select.append(option);
    });
  }

  function getFilterSelectValue(select) {
    return getFilterSelectValues(select)[0] || "";
  }

  function setFilterSelectValue(select, value, { dispatch = true } = {}) {
    setFilterSelectValues(select, value ? [value] : []);
    if (dispatch) {
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function enhanceFilterCombobox(select, {
    allowExclude = false,
    singleSelect = false,
    clearable = true,
    searchable = true,
    removableChips = null,
    closeOnSelect = null,
    onOpen = null,
    menuActions = null,
    optionRemove = false,
    onRemoveOption = null,
    creatable = false,
    createLabel = (query) => `Add “${query}”`,
    onCreate = null,
    openOnQuery = false,
    getOptionMark = null
  } = {}) {
    const resolveOptionMark = typeof getOptionMark === "function"
      ? getOptionMark
      : (select.id === "franchiseFilterSelect"
        ? createFranchiseFilterOptionMark
        : (select.id === "ownerFilterSelect"
          ? createFranchiseeFilterOptionMark
          : (select.id === "categoryFilterSelect" ? createCategoryFilterOptionMark : null)));
    const field = select.closest(".filter-select-field");
    if (!field) return null;
    if (filterComboboxes.has(select)) return filterComboboxes.get(select);

    const canRemoveChips = removableChips ?? clearable;
    const shouldCloseOnSelect = closeOnSelect ?? singleSelect;
    const placeholder = getComboboxPlaceholder(select);
    const control = document.createElement("div");
    const chips = document.createElement("div");
    const input = document.createElement("input");
    const clearButton = document.createElement("button");
    const menu = document.createElement("div");
    const menuList = document.createElement("div");
    const chevron = field.querySelector("img");
    const menuId = `${select.id || "filter"}ComboboxOptions`;
    let isOpen = false;
    let searchQuery = "";
    let activeOptionIndex = -1;
    let renderedOptions = [];
    let optionTooltip = null;
    let suppressOpenOnFocus = false;

    select.classList.add("filter-native-select");
    select.multiple = true;
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    control.className = "filter-combobox-control";
    control.setAttribute("role", "presentation");

    chips.className = "filter-combobox-chips";

    input.className = "filter-combobox-input";
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.readOnly = !searchable;
    input.placeholder = placeholder;
    if (select.dataset.inputId) {
      input.id = select.dataset.inputId;
    }
    input.setAttribute("aria-label", select.getAttribute("aria-label") || placeholder);
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-haspopup", "listbox");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", menuId);

    clearButton.className = "filter-combobox-clear";
    clearButton.type = "button";
    clearButton.setAttribute("aria-label", `Clear ${placeholder}`);
    clearButton.hidden = true;

    const isModalField = Boolean(field.closest(".proto-modal-field, .target-modal-field"));
    let trailing = null;

    if (isModalField && chevron) {
      const chevronSrc = chevron.getAttribute("src") || "";
      const clearIconSrc = chevronSrc.replace(/chevron\.svg(?:\?.*)?$/, "remove.svg");

      if (clearIconSrc !== chevronSrc) {
        clearButton.classList.add("filter-combobox-clear--header-match");
        const clearIcon = document.createElement("img");
        clearIcon.src = clearIconSrc;
        clearIcon.alt = "";
        clearIcon.setAttribute("aria-hidden", "true");
        clearButton.append(clearIcon);

        const chevronSlot = document.createElement("span");
        chevronSlot.className = "filter-combobox-chevron";
        chevronSlot.setAttribute("aria-hidden", "true");
        chevronSlot.append(chevron);

        trailing = document.createElement("div");
        trailing.className = "filter-combobox-trailing";
        trailing.append(clearButton, chevronSlot);
        field.classList.add("has-modal-trailing");
      } else {
        clearButton.textContent = "×";
      }
    } else {
      clearButton.textContent = "×";
    }

    menu.className = "filter-combobox-menu";
    menu.id = menuId;
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", select.getAttribute("aria-label") || placeholder);
    menuList.className = "filter-combobox-options proto-scrollbar";

    field.classList.toggle("is-not-clearable", !clearable);
    field.classList.toggle("is-single-select", singleSelect);

    control.append(chips, input);
    if (trailing) {
      field.append(control, trailing);
    } else {
      field.insertBefore(control, chevron || null);
      field.insertBefore(clearButton, chevron || null);
    }
    menu.append(menuList);
    field.append(menu);

    const resolvedMenuActions = Array.isArray(menuActions) ? menuActions : [];
    const menuActionButtons = [];

    if (resolvedMenuActions.length) {
      const menuFooter = document.createElement("div");
      menuFooter.className = "filter-combobox-menu-footer";

      const divider = document.createElement("div");
      divider.className = "filter-combobox-divider";
      divider.setAttribute("role", "separator");
      menuFooter.append(divider);

      resolvedMenuActions.forEach((action, actionIndex) => {
        const actionButton = document.createElement("button");
        actionButton.type = "button";
        actionButton.id = `${menuId}-action-${actionIndex}`;
        actionButton.className = "filter-combobox-menu-action";

        if (action.icon) {
          const actionIcon = document.createElement("span");
          actionIcon.className = "filter-combobox-menu-action-icon";
          actionIcon.setAttribute("aria-hidden", "true");
          actionIcon.style.backgroundImage = `url("${action.icon}")`;

          const actionLabel = document.createElement("span");
          actionLabel.className = "filter-combobox-menu-action-label";
          actionButton.append(actionIcon, actionLabel);
        }

        actionButton.addEventListener("mousedown", (event) => {
          event.preventDefault();
        });
        actionButton.addEventListener("click", () => {
          action.onClick?.({
            query: searchQuery.trim(),
            create: (value) => selectComboboxOption(String(value || "").trim())
          });
          closeCombobox();
        });
        menuFooter.append(actionButton);
        menuActionButtons.push({ action, button: actionButton });
      });

      menu.append(menuFooter);
      syncMenuActionLabels();
    }

    function getOptionTooltip() {
      if (!optionTooltip) {
        optionTooltip = document.createElement("div");
        optionTooltip.className = "filter-combobox-floating-tooltip";
      }

      return optionTooltip;
    }

    function positionOptionTooltip(target) {
      const tooltipText = target.dataset.tooltip;
      if (!tooltipText) return;

      const tooltip = getOptionTooltip();
      tooltip.textContent = tooltipText;

      if (!tooltip.isConnected) {
        document.body.append(tooltip);
      }

      window.fitTooltipToContent?.(tooltip);

      const targetRect = target.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();
      const viewportPadding = 8;
      const centeredLeft = targetRect.left + (targetRect.width / 2) - (tooltipRect.width / 2);
      const left = Math.min(
        Math.max(viewportPadding, centeredLeft),
        window.innerWidth - tooltipRect.width - viewportPadding
      );
      const top = Math.max(viewportPadding, targetRect.top - tooltipRect.height - 6);

      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    }

    function showOptionTooltip(event) {
      positionOptionTooltip(event.currentTarget);
      getOptionTooltip().classList.add("is-visible");
    }

    function hideOptionTooltip() {
      optionTooltip?.classList.remove("is-visible");
    }

    function getSelectedOptions() {
      const selectedValues = new Set(getFilterSelectValues(select));
      return getComboboxOptions(select).filter((option) => selectedValues.has(option.value));
    }

    function getNavigableButtons() {
      return [
        ...menuList.querySelectorAll(".filter-combobox-option"),
        ...menuActionButtons.map(({ button }) => button)
      ];
    }

    function clearActiveOption() {
      getNavigableButtons().forEach((button) => button.classList.remove("is-active"));
      activeOptionIndex = -1;
      input.removeAttribute("aria-activedescendant");
    }

    function setActiveOption(index) {
      const navigableButtons = getNavigableButtons();
      if (!navigableButtons.length) {
        clearActiveOption();
        return;
      }

      activeOptionIndex = (index + navigableButtons.length) % navigableButtons.length;
      navigableButtons.forEach((optionButton, optionIndex) => {
        const isActive = optionIndex === activeOptionIndex;
        optionButton.classList.toggle("is-active", isActive);
        if (isActive) {
          if (optionButton.id) {
            input.setAttribute("aria-activedescendant", optionButton.id);
          }
          optionButton.scrollIntoView({ block: "nearest" });
        }
      });
    }

    function activateCreateAction() {
      if (!creatable || !menuActionButtons.length || !searchQuery.trim()) return false;

      setActiveOption(renderedOptions.length);
      return true;
    }

    function confirmActiveOption() {
      if (activeOptionIndex < 0) return false;

      if (activeOptionIndex < renderedOptions.length) {
        const option = renderedOptions[activeOptionIndex];
        if (!option) return false;
        selectComboboxOption(option.value);
        return true;
      }

      const action = menuActionButtons[activeOptionIndex - renderedOptions.length];
      if (!action) return false;
      action.button.click();
      return true;
    }

    function dispatchComboboxChange() {
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }

    function setSelectedValues(values, { dispatch = true } = {}) {
      setFilterSelectValues(select, values);
      syncComboboxDisplay();

      if (isOpen) {
        renderComboboxOptions();
      }

      if (dispatch) {
        dispatchComboboxChange();
      }
    }

    function removeSelectedValue(value) {
      const nextValues = getFilterSelectValues(select).filter((selectedValue) => selectedValue !== value);
      setSelectedValues(nextValues);
      suppressOpenOnFocus = true;
      input.focus({ preventScroll: true });
      suppressOpenOnFocus = false;
    }

    function isValueExcluded(value) {
      const option = Array.from(select.options).find((candidate) => candidate.value === value);
      return option?.dataset.exclude === "true";
    }

    function setOptionExcluded(value, excluded) {
      const option = Array.from(select.options).find((candidate) => candidate.value === value);
      if (!option) return;

      if (excluded) {
        option.dataset.exclude = "true";
      } else {
        delete option.dataset.exclude;
      }
    }

    function setValueExcluded(value, excluded) {
      setOptionExcluded(value, excluded);
      syncComboboxDisplay();
      if (isOpen) {
        renderComboboxOptions();
      }
      dispatchComboboxChange();
      input.focus({ preventScroll: true });
    }

    function syncComboboxDisplay() {
      const selectedOptions = getSelectedOptions();
      const hasSelection = selectedOptions.length > 0;
      chips.innerHTML = "";

      if (singleSelect) {
        const selectedOption = selectedOptions[0] || null;

        if (isOpen && searchable) {
          input.value = searchQuery;
          input.placeholder = placeholder;
        } else if (selectedOption) {
          input.value = selectedOption.label;
          input.placeholder = "";
        } else {
          input.value = "";
          input.placeholder = placeholder;
        }

        field.classList.toggle("has-selection", hasSelection);
        clearButton.hidden = !clearable || !hasSelection;
        return;
      }

      selectedOptions.forEach((option) => {
        const excluded = allowExclude && isValueExcluded(option.value);
        chips.append(renderFilterChip({
          label: option.label,
          excluded,
          allowToggle: allowExclude,
          chipClickable: allowExclude,
          onToggleExclude: () => setValueExcluded(option.value, !excluded),
          onRemove: canRemoveChips ? () => removeSelectedValue(option.value) : null
        }));
      });

      input.placeholder = hasSelection ? "" : placeholder;
      field.classList.toggle("has-selection", hasSelection);
      clearButton.hidden = !clearable || !hasSelection;
    }

    function closeCombobox({ restoreDisplay = true } = {}) {
      if (!isOpen) return;

      hideOptionTooltip();
      isOpen = false;
      searchQuery = "";
      input.value = "";
      renderedOptions = [];
      clearActiveOption();
      field.classList.remove("is-open");
      input.setAttribute("aria-expanded", "false");
      menuList.innerHTML = "";
      clearOpenMenuScrollRoom(field);

      if (restoreDisplay) {
        syncComboboxDisplay();
      }
    }

    function findComboboxOption(value) {
      const text = String(value || "").trim();
      if (!text) return null;

      const normalized = normalizeComboboxText(text);
      return Array.from(select.options).find((option) => (
        option.value === text
        || normalizeComboboxText(option.textContent) === normalized
      )) || null;
    }

    function ensureComboboxOption(value, label = value) {
      const text = String(value || "").trim();
      if (!text) return "";

      const existing = findComboboxOption(text);
      if (existing) return existing.value;

      const option = document.createElement("option");
      option.value = text;
      option.textContent = String(label || text).trim() || text;
      select.append(option);
      return text;
    }

    function resolveMenuActionLabel(action) {
      const query = searchQuery.trim();
      if (typeof action.label === "function") return action.label(query);
      if (creatable && query) return createLabel(query);
      return action.label;
    }

    function syncMenuActionLabels() {
      menuActionButtons.forEach(({ action, button }) => {
        const label = resolveMenuActionLabel(action);
        const labelEl = button.querySelector(".filter-combobox-menu-action-label");
        if (labelEl) labelEl.textContent = label;
        else button.textContent = label;
      });
    }

    function selectComboboxOption(value, { excluded = false } = {}) {
      const existed = Boolean(findComboboxOption(value));
      const resolvedValue = ensureComboboxOption(value);
      if (!resolvedValue) return;

      const currentValues = getFilterSelectValues(select);
      if (!singleSelect && currentValues.includes(resolvedValue)) return;

      searchQuery = "";
      input.value = "";
      setFilterSelectValues(select, singleSelect ? [resolvedValue] : [...currentValues, resolvedValue]);
      setOptionExcluded(resolvedValue, excluded);
      syncComboboxDisplay();
      if (isOpen && openOnQuery && !String(searchQuery || "").trim()) {
        closeCombobox();
      } else if (isOpen) {
        renderComboboxOptions();
      }
      dispatchComboboxChange();
      if (!existed) onCreate?.(resolvedValue);

      if (shouldCloseOnSelect) {
        closeCombobox();
        input.blur();
        return;
      }

      input.focus({ preventScroll: true });
    }

    function shouldRenderComboboxOption(option, selectedValues, normalizedQuery) {
      if (option.divider) return false;

      const matchesQuery = normalizeComboboxText(option.label).includes(normalizedQuery)
        || Boolean(option.meta && normalizeComboboxText(option.meta).includes(normalizedQuery));
      if (singleSelect) return matchesQuery;
      return !selectedValues.has(option.value) && matchesQuery;
    }

    function renderComboboxOptions() {
      const normalizedQuery = normalizeComboboxText(searchQuery);
      const selectedValues = new Set(getFilterSelectValues(select));
      const allOptions = getComboboxOptions(select);

      hideOptionTooltip();
      renderedOptions = allOptions.filter((option) => (
        shouldRenderComboboxOption(option, selectedValues, normalizedQuery)
      ));

      const visibleOptions = [];
      allOptions.forEach((option, index) => {
        if (option.divider) {
          const hasSelectableBefore = allOptions
            .slice(0, index)
            .some((candidate) => shouldRenderComboboxOption(candidate, selectedValues, normalizedQuery));
          const hasSelectableAfter = allOptions
            .slice(index + 1)
            .some((candidate) => shouldRenderComboboxOption(candidate, selectedValues, normalizedQuery));
          if (hasSelectableBefore && hasSelectableAfter) {
            visibleOptions.push(option);
          }
          return;
        }

        if (shouldRenderComboboxOption(option, selectedValues, normalizedQuery)) {
          visibleOptions.push(option);
        }
      });

      menuList.innerHTML = "";
      syncMenuActionLabels();

      if (!visibleOptions.length) {
        const emptyState = document.createElement("div");
        emptyState.className = "filter-combobox-empty";
        emptyState.textContent = "No results found";
        menuList.append(emptyState);
        if (!activateCreateAction()) {
          clearActiveOption();
        }
        scheduleFitOpenMenus();
        return;
      }

      visibleOptions.forEach((option, index) => {
        if (option.divider) {
          const divider = document.createElement("div");
          divider.className = "filter-combobox-divider";
          divider.setAttribute("role", "separator");
          menuList.append(divider);
          return;
        }

        const canRemoveOption = !option.create && (
          typeof optionRemove === "function" ? Boolean(optionRemove(option)) : Boolean(optionRemove)
        );
        const hasRowActions = (allowExclude || canRemoveOption) && !option.create;
        const optionButton = document.createElement(hasRowActions ? "div" : "button");
        const optionLabel = document.createElement("span");
        optionButton.className = "filter-combobox-option";
        if (option.create) optionButton.classList.add("is-create");
        if (canRemoveOption) optionButton.classList.add("has-option-remove");
        if (!hasRowActions) {
          optionButton.type = "button";
        }
        optionButton.id = `${menuId}-${index}`;
        optionButton.dataset.value = option.value;
        optionButton.setAttribute("role", "option");
        const isSelected = selectedValues.has(option.value);
        optionButton.classList.toggle("is-selected", isSelected && !option.create);
        optionButton.setAttribute("aria-selected", String(isSelected && !option.create));
        optionLabel.className = "filter-combobox-option-label";
        optionLabel.textContent = option.label;

        let optionText = optionLabel;
        if (option.meta) {
          const optionMeta = document.createElement("span");
          optionMeta.className = "filter-combobox-option-meta";
          optionMeta.textContent = option.meta;
          optionText = document.createElement("span");
          optionText.className = "filter-combobox-option-text";
          optionText.append(optionLabel, optionMeta);
          optionButton.classList.add("has-meta");
        }

        const optionMark = !option.create && typeof resolveOptionMark === "function"
          ? resolveOptionMark(option)
          : null;
        if (optionMark) {
          optionButton.classList.add("has-mark");
          optionButton.append(optionMark);
        }

        if (singleSelect || option.create) {
          const optionCheck = document.createElement("span");
          optionCheck.className = option.create
            ? "filter-combobox-option-create-icon"
            : "filter-combobox-option-check";
          optionCheck.setAttribute("aria-hidden", "true");
          optionButton.append(optionCheck);
        }

        optionButton.append(optionText);

        if (canRemoveOption) {
          const removeAction = document.createElement("button");
          removeAction.className = "filter-combobox-option-remove";
          removeAction.type = "button";
          removeAction.tabIndex = -1;
          removeAction.setAttribute("aria-label", `Remove ${option.label}`);
          removeAction.addEventListener("mousedown", (event) => {
            event.preventDefault();
            event.stopPropagation();
          });
          removeAction.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            onRemoveOption?.(option.value, option);
          });
          optionButton.append(removeAction);
        }

        if (allowExclude) {
          const optionActions = document.createElement("span");
          const includeAction = document.createElement("button");
          const excludeAction = document.createElement("button");

          optionActions.className = "filter-combobox-option-actions";

          includeAction.className = "filter-combobox-option-action is-include";
          includeAction.type = "button";
          includeAction.tabIndex = -1;
          includeAction.setAttribute("aria-label", `Include ${option.label} in results`);
          includeAction.dataset.tooltip = "Include\nin results";

          excludeAction.className = "filter-combobox-option-action is-exclude";
          excludeAction.type = "button";
          excludeAction.tabIndex = -1;
          excludeAction.setAttribute("aria-label", `Exclude ${option.label} from results`);
          excludeAction.dataset.tooltip = "Exclude\nfrom results";

          [includeAction, excludeAction].forEach((actionButton) => {
            actionButton.addEventListener("mousedown", (event) => {
              event.preventDefault();
              event.stopPropagation();
            });
            actionButton.addEventListener("mouseenter", showOptionTooltip);
            actionButton.addEventListener("mouseleave", hideOptionTooltip);
            actionButton.addEventListener("focus", showOptionTooltip);
            actionButton.addEventListener("blur", hideOptionTooltip);
            actionButton.addEventListener("click", hideOptionTooltip);
          });

          includeAction.addEventListener("click", (event) => {
            event.stopPropagation();
            selectComboboxOption(option.value);
          });

          excludeAction.addEventListener("click", (event) => {
            event.stopPropagation();
            selectComboboxOption(option.value, { excluded: true });
          });

          optionActions.append(includeAction, excludeAction);
          optionButton.append(optionActions);
        }

        optionButton.addEventListener("mousedown", (event) => {
          event.preventDefault();
        });

        optionButton.addEventListener("click", () => {
          selectComboboxOption(option.value);
          input.focus({ preventScroll: true });
        });

        menuList.append(optionButton);
      });

      const navigableCount = renderedOptions.length + menuActionButtons.length;
      if (activeOptionIndex >= navigableCount) {
        activeOptionIndex = -1;
      }

      if (activeOptionIndex >= 0) {
        setActiveOption(activeOptionIndex);
      } else {
        clearActiveOption();
      }

      scheduleFitOpenMenus();
    }

    function openCombobox({ selectInputText = searchable } = {}) {
      if (select.disabled) return;

      onOpen?.();
      isOpen = true;
      searchQuery = "";
      field.classList.add("is-open");
      input.setAttribute("aria-expanded", "true");
      syncComboboxDisplay();
      renderComboboxOptions();
      revealOpenMenu(field);

      if (selectInputText) {
        input.focus({ preventScroll: true });
      }
    }

    function syncDisabledState() {
      const isDisabled = select.disabled;
      input.disabled = isDisabled;
      field.classList.toggle("is-disabled", isDisabled);

      if (isDisabled) {
        closeCombobox();
      }
    }

    function shouldHoldMenuUntilQuery() {
      return openOnQuery && !String(input.value || "").trim();
    }

    input.addEventListener("mousedown", () => {
      if (singleSelect || isOpen || select.disabled || shouldHoldMenuUntilQuery()) return;

      openCombobox({ selectInputText: searchable });
    });

    input.addEventListener("focus", () => {
      if (singleSelect || suppressOpenOnFocus || isOpen || shouldHoldMenuUntilQuery()) return;

      openCombobox({ selectInputText: searchable });
    });

    input.addEventListener("input", () => {
      if (!searchable) return;

      searchQuery = input.value;

      if (shouldHoldMenuUntilQuery()) {
        if (isOpen) closeCombobox();
        return;
      }

      if (!isOpen) {
        isOpen = true;
        field.classList.add("is-open");
        input.setAttribute("aria-expanded", "true");
        revealOpenMenu(field);
      }

      renderComboboxOptions();
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Backspace" && input.value === "") {
        if (!canRemoveChips) return;

        const currentValues = getFilterSelectValues(select);
        if (currentValues.length) {
          event.preventDefault();
          setSelectedValues(currentValues.slice(0, -1));
        }
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!isOpen && shouldHoldMenuUntilQuery()) return;

        event.preventDefault();
        if (!isOpen) {
          openCombobox();
          const navigableCount = renderedOptions.length + menuActionButtons.length;
          if (navigableCount) {
            setActiveOption(event.key === "ArrowDown" ? 0 : navigableCount - 1);
          }
          return;
        }
        setActiveOption(activeOptionIndex + (event.key === "ArrowDown" ? 1 : -1));
        return;
      }

      if (event.key === "Enter") {
        if (!isOpen) return;
        if (confirmActiveOption()) {
          event.preventDefault();
        }
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        closeCombobox();
        input.blur();
      }
    });

    input.addEventListener("blur", () => {
      window.setTimeout(() => closeCombobox(), 100);
    });

    clearButton.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });

    clearButton.addEventListener("click", () => {
      if (!clearable) return;

      setSelectedValues([]);
      input.focus({ preventScroll: true });
    });

    menuList.addEventListener("scroll", hideOptionTooltip);
    window.addEventListener("resize", hideOptionTooltip);

    if (singleSelect) {
      control.addEventListener("mousedown", (event) => {
        if (select.disabled || clearButton.contains(event.target)) return;

        event.preventDefault();

        if (isOpen) {
          closeCombobox();
          input.blur();
          return;
        }

        openCombobox({ selectInputText: searchable });
        input.focus({ preventScroll: true });
      });
    }

    field.addEventListener("mousedown", (event) => {
      if (singleSelect) return;

      const section = field.closest(".filter-section");
      if (section?.classList.contains("filter-section-collapsed")) {
        event.preventDefault();
        return;
      }

      if (event.target === input || menu.contains(event.target) || clearButton.contains(event.target)) return;
      if (select.disabled) return;

      const wasOpen = isOpen;
      event.preventDefault();
      input.focus({ preventScroll: true });

      if (wasOpen) {
        closeCombobox();
      } else if (!shouldHoldMenuUntilQuery()) {
        openCombobox({ selectInputText: true });
      }
    });

    select.addEventListener("change", () => {
      syncComboboxDisplay();
      if (isOpen) {
        renderComboboxOptions();
      }
    });

    const comboboxApi = {
      close: closeCombobox,
      getValue: () => getFilterSelectValue(select),
      setValue(value, options = {}) {
        setFilterSelectValue(select, value, options);
        syncComboboxDisplay();
        if (isOpen) {
          renderComboboxOptions();
        }
      },
      reset(value = "") {
        closeCombobox({ restoreDisplay: false });
        setFilterSelectValues(select, value ? [value] : []);
        syncComboboxDisplay();
      },
      setOptions(options, optionsConfig = {}) {
        setComboboxOptions(select, options, optionsConfig);
        syncComboboxDisplay();
        if (isOpen) {
          renderComboboxOptions();
        }
      },
      sync() {
        syncDisabledState();
        syncComboboxDisplay();
        if (isOpen) {
          renderComboboxOptions();
        }
      }
    };

    filterComboboxes.set(select, comboboxApi);
    comboboxApi.sync();
    return comboboxApi;
  }

  function syncFilterComboboxes() {
    filterComboboxes.forEach((combobox) => {
      combobox.sync();
    });
  }

  const DROPDOWN_VIEWPORT_GAP = 8;
  const OPEN_MENU_SPACER_CLASS = "filter-combobox-scroll-spacer";
  let fitMenusFrame = 0;
  const openMenuScrollers = new Set();

  function getScrollParent(element) {
    let node = element?.parentElement;

    while (node && node !== document.documentElement) {
      const overflowY = getComputedStyle(node).overflowY;
      if (overflowY === "auto" || overflowY === "scroll") return node;
      node = node.parentElement;
    }

    return null;
  }

  function getDesiredOpenMenuSpace(field) {
    const menu = field.querySelector(".filter-combobox-menu");
    const list = field.querySelector(".filter-combobox-options");
    const footer = menu?.querySelector(".filter-combobox-menu-footer");
    const rowHeight = readPxToken(list || field, "--control-height", 48);
    const menuPad = menu
      ? (parseFloat(getComputedStyle(menu).paddingTop) || 0)
        + (parseFloat(getComputedStyle(menu).paddingBottom) || 0)
      : 0;

    return (
      rowHeight * 5
      + (footer?.offsetHeight || 0)
      + menuPad
      + DROPDOWN_VIEWPORT_GAP
      + readPxToken(document.documentElement, "--dropdown-offset-closed", 2)
      + readPxToken(document.documentElement, "--dropdown-reveal-travel", 10)
    );
  }

  function clearOpenMenuScrollRoom(field) {
    const scoped = field ? [getScrollParent(field)].filter(Boolean) : [...openMenuScrollers];
    scoped.forEach((scroller) => {
      scroller.querySelectorAll(`:scope > .${OPEN_MENU_SPACER_CLASS}`).forEach((spacer) => spacer.remove());
      openMenuScrollers.delete(scroller);
    });
  }

  function revealOpenMenu(field) {
    if (!field) return;

    const scroller = getScrollParent(field);
    if (!scroller) {
      scheduleFitOpenMenus();
      return;
    }

    const desired = getDesiredOpenMenuSpace(field);
    const overflow = Math.ceil(
      field.getBoundingClientRect().bottom + desired - scroller.getBoundingClientRect().bottom
    );

    if (overflow <= 1) {
      clearOpenMenuScrollRoom(field);
      scheduleFitOpenMenus();
      return;
    }

    const remaining = Math.max(0, scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop);
    const extra = Math.max(0, overflow - remaining);
    let spacer = scroller.querySelector(`:scope > .${OPEN_MENU_SPACER_CLASS}`);

    if (extra > 0) {
      if (!spacer) {
        spacer = document.createElement("div");
        spacer.className = OPEN_MENU_SPACER_CLASS;
        spacer.setAttribute("aria-hidden", "true");
        scroller.append(spacer);
      }
      spacer.style.height = `${extra}px`;
      openMenuScrollers.add(scroller);
    } else if (spacer) {
      spacer.remove();
      openMenuScrollers.delete(scroller);
    }

    scroller.scrollTop += overflow;
    scheduleFitOpenMenus();
  }

  function readPxToken(element, name, fallback) {
    const value = parseFloat(getComputedStyle(element).getPropertyValue(name));
    return Number.isFinite(value) ? value : fallback;
  }

  function getClippingBottom(element) {
    let bottom = window.innerHeight;
    let node = element.parentElement;

    while (node && node !== document.documentElement) {
      const overflowY = getComputedStyle(node).overflowY;
      if (overflowY === "auto" || overflowY === "scroll" || overflowY === "hidden" || overflowY === "clip") {
        bottom = Math.min(bottom, node.getBoundingClientRect().bottom);
      }
      node = node.parentElement;
    }

    return bottom;
  }

  function fitDropdownList(anchor, list, { capPx, menuIsList = false } = {}) {
    if (!anchor || !list) return;

    const menu = menuIsList
      ? list
      : (list.closest(".filter-combobox-menu, .owner-search-menu, .dataset-selector-menu") || list.parentElement);
    const menuStyle = menu ? getComputedStyle(menu) : null;
    const menuPad = menu && !menuIsList
      ? (parseFloat(menuStyle.paddingTop) || 0) + (parseFloat(menuStyle.paddingBottom) || 0)
      : 0;
    const footer = menu && !menuIsList ? menu.querySelector(".filter-combobox-menu-footer") : null;
    const available = Math.floor(
      getClippingBottom(anchor)
      - anchor.getBoundingClientRect().bottom
      - DROPDOWN_VIEWPORT_GAP
      - readPxToken(document.documentElement, "--dropdown-offset-closed", 2)
      - readPxToken(document.documentElement, "--dropdown-reveal-travel", 10)
      - menuPad
      - (footer?.offsetHeight || 0)
    );
    const rowHeight = readPxToken(list, "--control-height", 48);
    const cap = capPx ?? rowHeight * 5;
    const fitted = Math.max(Math.min(rowHeight, cap), Math.min(cap, available));

    list.style.setProperty("--proto-dropdown-available-height", `${fitted}px`);
    list.classList.toggle("is-scrollable", list.scrollHeight > list.clientHeight + 1);
  }

  function fitOpenMenus() {
    document.querySelectorAll(
      ".filter-select-field.is-open .filter-combobox-options, .filter-location-search-field.is-open .filter-combobox-options"
    ).forEach((list) => {
      fitDropdownList(list.closest(".filter-select-field, .filter-location-search-field"), list);
    });
    document.querySelectorAll(".owner-search.is-open .owner-search-options").forEach((list) => {
      fitDropdownList(list.closest(".owner-search"), list, { capPx: 210 });
    });
    document.querySelectorAll(".cst-splash__search.is-suggestions-open .cst-splash__search-suggestions").forEach((list) => {
      fitDropdownList(list.closest(".cst-splash__search"), list, { capPx: 330, menuIsList: true });
    });
    document.querySelectorAll(".territory-crossroad__search.is-suggestions-open .territory-crossroad__search-suggestions").forEach((list) => {
      fitDropdownList(list.closest(".territory-crossroad__search"), list, { capPx: 310, menuIsList: true });
    });
    document.querySelectorAll(".filter-search.is-suggestions-open .filter-search-options").forEach((list) => {
      fitDropdownList(list.closest(".filter-search"), list, { capPx: 280 });
    });
    document.querySelectorAll(".filter-search-query-field.is-open .filter-combobox-options").forEach((list) => {
      fitDropdownList(list.closest(".filter-search-query-field"), list, { capPx: 280 });
    });
  }

  function scheduleFitOpenMenus() {
    if (fitMenusFrame) return;

    fitMenusFrame = window.requestAnimationFrame(() => {
      fitMenusFrame = 0;
      fitOpenMenus();
    });
  }

  window.addEventListener("resize", scheduleFitOpenMenus);

  function closeComboboxesInSection(section) {
    section?.querySelectorAll(".filter-field-select").forEach((select) => {
      filterComboboxes.get(select)?.close();
    });
  }

  function bindComboboxOutsideClick(onOutside) {
    document.addEventListener("mousedown", (event) => {
      filterComboboxes.forEach((combobox, select) => {
        const field = select.closest(".filter-select-field");
        if (!field?.contains(event.target)) {
          combobox.close();
        }
      });

      onOutside?.(event);
    });
  }

  window.WefranchFilterCombobox = {
    enhance: enhanceFilterCombobox,
    getOptions: getComboboxOptions,
    getValue: getFilterSelectValue,
    getValues: getFilterSelectValues,
    getIncludedValues: getFilterSelectIncludedValues,
    getExcludedValues: getFilterSelectExcludedValues,
    setValue: setFilterSelectValue,
    setValues: setFilterSelectValues,
    setOptions: setComboboxOptions,
    setIncludedExcludedValues: setFilterSelectIncludedExcludedValues,
    syncAll: syncFilterComboboxes,
    getCombobox: (select) => filterComboboxes.get(select),
    closeComboboxesInSection,
    bindOutsideClick: bindComboboxOutsideClick,
    renderChip: renderFilterChip,
    normalizeText: normalizeComboboxText,
    fitOpenMenus: scheduleFitOpenMenus,
    revealOpenMenu,
    clearOpenMenuScrollRoom,
    getFranchiseSlug,
    getFranchiseLogoSrc,
    getCategoryIconSrc,
    createFranchiseOptionMark: createFranchiseFilterOptionMark
  };

  window.normalizeComboboxText = normalizeComboboxText;
})();
