// "Show histogram" in the More dropdown: a unit-size distribution of the
// franchisee companies currently in view. Each bar counts how many owners fall
// into a unit-count range. The franchisees and their unit counts are the
// table's, so the chart matches what the table shows.
// Selecting a bar lists the franchisees in that range below the chart.

const showHistogramBtn = document.getElementById("showHistogramBtn");
const unitHistogramModalOverlay = document.getElementById("unitHistogramModal");
const unitHistogramBody = document.getElementById("unitHistogramBody");
const unitHistogramSubtitle = document.getElementById("unitHistogramModalSubtitle");

// Fixed ranges. Leading and trailing empty buckets are trimmed at render time
// so the chart hugs the real spread of the current scope.
const UNIT_HISTOGRAM_BUCKETS = [
  { label: "1–5", min: 1, max: 5 },
  { label: "6–10", min: 6, max: 10 },
  { label: "11–15", min: 11, max: 15 },
  { label: "16–25", min: 16, max: 25 },
  { label: "26–35", min: 26, max: 35 },
  { label: "36–50", min: 36, max: 50 },
  { label: "51–75", min: 51, max: 75 },
  { label: "76–100", min: 76, max: 100 },
  { label: "101–150", min: 101, max: 150 },
  { label: "151–250", min: 151, max: 250 },
  { label: "251–500", min: 251, max: 500 },
  { label: "501+", min: 501, max: Infinity }
];

let unitHistogramBuckets = [];
let selectedUnitHistogramBucketIndex = null;

function getHistogramOwnerScope() {
  if (typeof getFilteredFranchisees === "function") return getFilteredFranchisees();
  return typeof owners !== "undefined" ? owners : [];
}

function buildUnitHistogramBuckets(ownerScope) {
  const buckets = UNIT_HISTOGRAM_BUCKETS.map((bucket) => ({ ...bucket, count: 0, members: [] }));
  let countedOwners = 0;

  ownerScope.forEach((owner) => {
    const unitCount = getOwnerVisibleUnitCount(owner);
    if (!Number.isFinite(unitCount) || unitCount < 1) return;

    const bucket = buckets.find((item) => unitCount >= item.min && unitCount <= item.max);
    if (!bucket) return;
    bucket.count += 1;
    bucket.members.push({ owner, unitCount });
    countedOwners += 1;
  });

  buckets.forEach((bucket) => {
    bucket.members.sort((a, b) => (
      b.unitCount - a.unitCount || String(a.owner.ownerName).localeCompare(String(b.owner.ownerName))
    ));
  });

  // Trim empty buckets at the edges so the axis starts/ends on real data.
  let start = buckets.findIndex((bucket) => bucket.count > 0);
  let end = buckets.length - 1;
  while (end >= 0 && buckets[end].count === 0) end -= 1;
  if (start === -1) {
    start = 0;
    end = buckets.length - 1;
  }

  return { buckets: buckets.slice(start, end + 1), countedOwners };
}

function formatFranchiseeCount(count) {
  return `${count.toLocaleString()} ${count === 1 ? "franchisee" : "franchisees"}`;
}

function buildUnitHistogramYTicks(maxCount) {
  if (maxCount <= 0) return [0];
  const segments = 4;
  const step = Math.max(1, Math.ceil(maxCount / segments));
  const ticks = [];
  for (let value = 0; value < maxCount; value += step) {
    ticks.push(value);
  }
  ticks.push(maxCount);
  return ticks;
}

function getUnitHistogramMemberMarkup({ owner, unitCount }) {
  const logoFallback = window.WefranchFranchiseeLogo.getFranchiseeLogoFallbackMarkup({ visible: !owner.logoSrc });
  const logoImage = owner.logoSrc
    ? `<img src="${escapeTableHtml(owner.logoSrc)}" alt="" onerror="${window.WefranchFranchiseeLogo.IMG_ERROR_HANDLER}">`
    : "";
  const name = escapeTableHtml(owner.ownerName);
  const unitLabel = `${unitCount.toLocaleString()} ${unitCount === 1 ? "unit" : "units"}`;

  return `
    <li class="unit-histogram-member-item">
      <button
        class="ui-control unit-histogram-member"
        type="button"
        data-owner-index="${owner.originalIndex}"
        aria-label="${name}, ${unitLabel}. Open franchisee"
      >
        <span class="ui-tile logo unit-histogram-member-logo" aria-hidden="true">${logoFallback}${logoImage}</span>
        <span class="unit-histogram-member-name">${name}</span>
        <span class="unit-histogram-member-units" aria-hidden="true">${unitCount.toLocaleString()}</span>
      </button>
    </li>
  `;
}

function syncUnitHistogramGridBlur() {
  const blurGrid = unitHistogramBody?.querySelector(".unit-histogram-grid--blur");
  if (!blurGrid) return;

  const bars = [...unitHistogramBody.querySelectorAll(".unit-histogram-chart.has-selection .unit-histogram-col:not(.is-selected) .unit-histogram-bar")];
  const gridBox = blurGrid.getBoundingClientRect();
  const images = [];
  const sizes = [];
  const positions = [];

  bars.forEach((bar) => {
    const box = bar.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return;
    images.push("linear-gradient(#000, #000)");
    sizes.push(`${box.width}px ${box.height}px`);
    positions.push(`${box.left - gridBox.left}px ${box.top - gridBox.top}px`);
  });

  const maskImage = images.join(", ");
  blurGrid.style.maskImage = maskImage;
  blurGrid.style.webkitMaskImage = maskImage;
  blurGrid.style.maskSize = sizes.join(", ");
  blurGrid.style.webkitMaskSize = sizes.join(", ");
  blurGrid.style.maskPosition = positions.join(", ");
  blurGrid.style.webkitMaskPosition = positions.join(", ");
  blurGrid.style.maskRepeat = "no-repeat";
  blurGrid.style.webkitMaskRepeat = "no-repeat";
  blurGrid.style.maskComposite = "add";
}

function renderUnitHistogramMembers() {
  const membersPanel = unitHistogramBody?.querySelector(".unit-histogram-members");
  if (!membersPanel) return;

  const selectedBucket = unitHistogramBuckets[selectedUnitHistogramBucketIndex] || null;

  const hasSelection = Boolean(selectedBucket);
  unitHistogramBody.querySelector(".unit-histogram-chart")?.classList.toggle("has-selection", hasSelection);
  unitHistogramBody.querySelector(".unit-histogram-chart-plot")?.classList.toggle("has-selection", hasSelection);
  unitHistogramBody.querySelectorAll(".unit-histogram-col").forEach((column) => {
    const isSelected = Number(column.dataset.bucketIndex) === selectedUnitHistogramBucketIndex;
    column.classList.toggle("is-selected", isSelected);
    column.setAttribute("aria-pressed", String(isSelected));
  });

  syncUnitHistogramGridBlur();

  if (!selectedBucket) {
    membersPanel.replaceChildren();
    return;
  }

  membersPanel.innerHTML = `
    <p class="unit-histogram-members-title">
      ${formatFranchiseeCount(selectedBucket.count)} with ${selectedBucket.label} units
    </p>
    <ul class="unit-histogram-members-list proto-scrollbar" aria-label="Franchisees with ${selectedBucket.label} units">
      ${selectedBucket.members.map(getUnitHistogramMemberMarkup).join("")}
    </ul>
  `;
}

function renderUnitHistogram() {
  if (!unitHistogramBody) return;
  hideUnitHistogramBarTooltip();

  const ownerScope = getHistogramOwnerScope();
  const { buckets, countedOwners } = buildUnitHistogramBuckets(ownerScope);
  const maxCount = buckets.reduce((max, bucket) => Math.max(max, bucket.count), 0);
  unitHistogramBuckets = buckets;
  selectedUnitHistogramBucketIndex = null;

  if (unitHistogramSubtitle) {
    unitHistogramSubtitle.textContent = countedOwners
      ? `${countedOwners.toLocaleString()} ${countedOwners === 1 ? "franchisee institution" : "franchisee institutions"} by units owned`
      : "No franchisees with units in the current view";
  }

  if (!countedOwners) {
    unitHistogramBody.innerHTML = `
      <div class="empty-state empty-state--fill unit-histogram-empty">
        <p class="empty-state__message">No franchisees match the current filters.</p>
      </div>
    `;
    return;
  }

  const yTicks = buildUnitHistogramYTicks(maxCount);
  const ySizerMarkup = yTicks.map((tick) => `<span>${tick.toLocaleString()}</span>`).join("");
  const yAxisTickMarkup = `
    <span class="unit-histogram-y-sizer" aria-hidden="true">${ySizerMarkup}</span>
    ${yTicks
      .slice()
      .reverse()
      .map((tick) => {
        const position = maxCount ? (tick / maxCount) * 100 : 0;
        return `<span class="unit-histogram-y-tick" style="bottom: ${position}%">${tick.toLocaleString()}</span>`;
      })
      .join("")}
  `;
  const gridMarkup = yTicks
    .map((tick) => {
      const position = maxCount ? (tick / maxCount) * 100 : 0;
      return `<span class="unit-histogram-grid-line" style="bottom: ${position}%"></span>`;
    })
    .join("");

  const columnsMarkup = buckets
    .map((bucket, index) => {
      const heightPercent = maxCount ? Math.round((bucket.count / maxCount) * 100) : 0;
      const sharePercent = countedOwners ? Math.round((bucket.count / countedOwners) * 100) : 0;
      const countLabel = formatFranchiseeCount(bucket.count);
      return `
        <button
          class="ui-control unit-histogram-col"
          type="button"
          data-bucket-index="${index}"
          data-tooltip="${countLabel}"
          aria-pressed="false"
          aria-label="${bucket.label} units: ${countLabel} (${sharePercent}%)"
          ${bucket.count ? "" : "disabled"}
        >
          <span class="unit-histogram-track" aria-hidden="true">
            <span
              class="unit-histogram-bar"
              style="height: 0"
              data-target-height="${heightPercent}%"
            ></span>
          </span>
        </button>
      `;
    })
    .join("");

  const xLabelsMarkup = buckets
    .map((bucket) => `<span class="unit-histogram-x-label">${bucket.label}</span>`)
    .join("");
  const denseClass = buckets.length > 8 ? " is-dense" : "";

  unitHistogramBody.innerHTML = `
    <div class="unit-histogram-plot">
      <div class="unit-histogram-y">
        <p class="unit-histogram-axis-caption unit-histogram-axis-caption--y">Number of institutions</p>
        <div class="unit-histogram-y-axis" aria-hidden="true">
          ${yAxisTickMarkup}
        </div>
      </div>
      <div class="unit-histogram-plot-main">
        <div class="unit-histogram-scroll proto-scrollbar" style="--unit-histogram-columns: ${buckets.length}">
          <div class="unit-histogram-chart-plot">
            <div class="unit-histogram-grid" aria-hidden="true">${gridMarkup}</div>
            <div class="unit-histogram-grid unit-histogram-grid--blur" aria-hidden="true">${gridMarkup}</div>
            <div class="unit-histogram-chart${denseClass}" role="group" aria-label="Number of institutions by units owned">
              ${columnsMarkup}
            </div>
          </div>
          <div class="unit-histogram-x-labels${denseClass}" aria-hidden="true">
            ${xLabelsMarkup}
          </div>
        </div>
        <p class="unit-histogram-axis-caption">Number of units owned</p>
      </div>
    </div>
    <section class="unit-histogram-members" aria-live="polite"></section>
  `;
  // The fresh markup is already the empty selection. Syncing it here reads
  // layout before the dialog can paint.
}

function animateUnitHistogramBars() {
  if (!unitHistogramBody) return;
  const bars = unitHistogramBody.querySelectorAll(".unit-histogram-bar");
  window.requestAnimationFrame(() => {
    bars.forEach((bar) => {
      const target = bar.getAttribute("data-target-height");
      if (target) bar.style.height = target;
    });
  });
}

function openUnitHistogramMember(ownerIndex) {
  unitHistogramModalApi.close();
  // The row action toggles, so skip it when this franchisee is already open.
  if (getActiveSidebarOwnerIndex() === ownerIndex) return;
  openFranchiseeFromTable(ownerIndex, { scrollTable: true });
}

let unitHistogramBarTooltip = null;
let unitHistogramBarTooltipTarget = null;

function getUnitHistogramBarTooltip() {
  if (!unitHistogramBarTooltip) {
    unitHistogramBarTooltip = document.createElement("div");
    unitHistogramBarTooltip.className = "filter-combobox-floating-tooltip is-over-modal unit-histogram-bar-tooltip";
    unitHistogramBarTooltip.setAttribute("role", "tooltip");
    document.body.append(unitHistogramBarTooltip);
  }

  return unitHistogramBarTooltip;
}

function getUnitHistogramTooltipColumn(node) {
  if (!(node instanceof Element) || !unitHistogramBody) return null;
  const column = node.closest(".unit-histogram-col");
  if (!column || !unitHistogramBody.contains(column) || !column.dataset.tooltip) return null;
  return column;
}

function positionUnitHistogramBarTooltip(column, tooltip) {
  const anchor = column.querySelector(".unit-histogram-bar") || column;
  window.fitTooltipToContent?.(tooltip);

  const targetRect = anchor.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  const viewportPadding = 8;
  const centeredLeft = targetRect.left + (targetRect.width / 2) - (tooltipRect.width / 2);
  const left = Math.min(
    Math.max(viewportPadding, centeredLeft),
    window.innerWidth - tooltipRect.width - viewportPadding
  );
  let top = targetRect.top - tooltipRect.height - 6;
  if (top < viewportPadding) {
    top = Math.min(window.innerHeight - tooltipRect.height - viewportPadding, targetRect.bottom + 6);
  }

  tooltip.style.left = `${Math.round(left)}px`;
  tooltip.style.top = `${Math.round(top)}px`;
}

function hideUnitHistogramBarTooltip() {
  unitHistogramBarTooltipTarget = null;
  unitHistogramBarTooltip?.classList.remove("is-visible");
}

function showUnitHistogramBarTooltip(column) {
  const text = column.dataset.tooltip?.trim();
  if (!text) return;

  unitHistogramBarTooltipTarget = column;
  const tooltip = getUnitHistogramBarTooltip();
  tooltip.replaceChildren();

  const count = document.createElement("span");
  count.className = "unit-histogram-tooltip-count";
  count.textContent = text;

  const show = document.createElement("span");
  show.className = "unit-histogram-tooltip-show";
  show.textContent = "Show franchisees";

  tooltip.append(count, show);
  tooltip.style.left = "0px";
  tooltip.style.top = "0px";
  tooltip.classList.add("is-visible");
  positionUnitHistogramBarTooltip(column, tooltip);
}

const unitHistogramModalApi = window.createProtoModal({
  overlay: unitHistogramModalOverlay,
  onOpen: renderUnitHistogram,
  onOpened: animateUnitHistogramBars,
  onBeforeClose: hideUnitHistogramBarTooltip,
  // Measuring this chart on the opening frame stalls the entrance.
  deferHeightMeasurement: true,
  getFocusElement: () => unitHistogramModalOverlay?.querySelector(".proto-modal-close")
});

unitHistogramBody?.addEventListener("mouseover", (event) => {
  const column = getUnitHistogramTooltipColumn(event.target);
  if (column === unitHistogramBarTooltipTarget) return;
  if (!column) {
    if (unitHistogramBarTooltipTarget && !unitHistogramBarTooltipTarget.contains(event.target)) {
      hideUnitHistogramBarTooltip();
    }
    return;
  }
  showUnitHistogramBarTooltip(column);
});

unitHistogramBody?.addEventListener("mouseout", (event) => {
  if (!unitHistogramBarTooltipTarget?.contains(event.target)) return;
  const relatedTarget = event.relatedTarget;
  if (relatedTarget instanceof Node && unitHistogramBarTooltipTarget.contains(relatedTarget)) return;
  hideUnitHistogramBarTooltip();
});

unitHistogramBody?.addEventListener("focusin", (event) => {
  const column = getUnitHistogramTooltipColumn(event.target);
  if (column) showUnitHistogramBarTooltip(column);
});

unitHistogramBody?.addEventListener("focusout", (event) => {
  if (!unitHistogramBarTooltipTarget) return;
  const relatedTarget = event.relatedTarget;
  if (relatedTarget instanceof Node && unitHistogramBarTooltipTarget.contains(relatedTarget)) return;
  hideUnitHistogramBarTooltip();
});

document.addEventListener("scroll", hideUnitHistogramBarTooltip, true);
window.addEventListener("resize", () => {
  hideUnitHistogramBarTooltip();
  syncUnitHistogramGridBlur();
});

unitHistogramBody?.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const member = event.target.closest(".unit-histogram-member");
  if (member) {
    openUnitHistogramMember(Number(member.dataset.ownerIndex));
    return;
  }

  const column = event.target.closest(".unit-histogram-col");
  if (!column || column.disabled) return;
  const bucketIndex = Number(column.dataset.bucketIndex);
  selectedUnitHistogramBucketIndex = selectedUnitHistogramBucketIndex === bucketIndex ? null : bucketIndex;
  renderUnitHistogramMembers();
});

showHistogramBtn?.addEventListener("click", () => {
  unitHistogramModalApi.open(showHistogramBtn);
});
