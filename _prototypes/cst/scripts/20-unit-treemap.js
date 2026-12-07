// "Show treemap" in the More dropdown: every franchisee in view as one tile.
// Tile area is units owned and tile shade is how many brands they operate.
// The smallest franchisees share a strip along the right edge, labeled only
// where a tile has room. The franchisees and their unit counts are the table's,
// so the chart agrees with it. Clicking a tile opens that franchisee.

const showTreemapBtn = document.getElementById("showTreemapBtn");
const unitTreemapModalOverlay = document.getElementById("unitTreemapModal");
const unitTreemapBody = document.getElementById("unitTreemapBody");
const unitTreemapSubtitle = document.getElementById("unitTreemapModalSubtitle");

const UNIT_TREEMAP_GAP = 4;
// The strip's tiles go down to a few pixels; the full gap would swallow the
// single-unit franchisees.
const UNIT_TREEMAP_STRIP_GAP = 2;
// Below this a tile has no room for a one-line name and its unit count at the
// compact size. Main-area franchisees that would land there move to the strip.
const UNIT_TREEMAP_LABEL_MIN = { width: 44, height: 34 };
// Strip tiles step down to a smaller name and count, then to the count alone.
const UNIT_TREEMAP_MINI_LABEL_MIN = { width: 24, height: 28 };
const UNIT_TREEMAP_COUNT_MIN = { width: 20, height: 13 };
const UNIT_TREEMAP_STRIP_MIN_THICKNESS = 24;

let unitTreemapEntries = [];
let unitTreemapTotalUnits = 0;
let unitTreemapMinBrands = 1;
let unitTreemapMaxBrands = 1;

function getTreemapOwnerScope() {
  if (typeof getFilteredFranchisees === "function") return getFilteredFranchisees();
  return typeof owners !== "undefined" ? owners : [];
}

function buildUnitTreemapEntries(ownerScope) {
  return ownerScope
    .map((owner) => ({
      owner,
      unitCount: getOwnerVisibleUnitCount(owner),
      brandCount: getTreemapBrandCount(owner)
    }))
    .filter((entry) => Number.isFinite(entry.unitCount) && entry.unitCount >= 1)
    .sort((a, b) => (
      b.unitCount - a.unitCount || String(a.owner.ownerName).localeCompare(String(b.owner.ownerName))
    ));
}

// Columns-only layout: a last column thinner than this joins the column before
// it, and tiles in the last column shorter than this share a block at its foot.
const UNIT_TREEMAP_COLUMN_MIN_THICKNESS = 16;
const UNIT_TREEMAP_COLUMN_MIN_TILE_LENGTH = 8;

// Squarified treemap (Bruls, Huizing, van Wijk). Values must be sorted large
// to small; the result keeps the input order. With `columnsOnly` every column
// runs top to bottom across the full height, placed left to right.
function getUnitTreemapRowAspect(areas, start, end, rowArea, side) {
  let max = 0;
  let min = Infinity;
  for (let index = start; index < end; index += 1) {
    max = Math.max(max, areas[index]);
    min = Math.min(min, areas[index]);
  }
  const sideSquared = side * side;
  const areaSquared = rowArea * rowArea;
  return Math.max((sideSquared * max) / areaSquared, areaSquared / (sideSquared * min));
}

function layoutUnitTreemap(values, width, height, columnsOnly = false) {
  const total = values.reduce((sum, value) => sum + value, 0);
  const rects = [];
  if (!total || width <= 0 || height <= 0) return rects;

  const scale = (width * height) / total;
  const areas = values.map((value) => value * scale);
  let x = 0;
  let y = 0;
  let freeWidth = width;
  let freeHeight = height;
  let index = 0;

  while (index < areas.length) {
    const isColumn = columnsOnly || freeWidth >= freeHeight;
    const side = isColumn ? freeHeight : freeWidth;
    let end = index + 1;
    let rowArea = areas[index];
    let aspect = getUnitTreemapRowAspect(areas, index, end, rowArea, side);

    while (end < areas.length) {
      const nextArea = rowArea + areas[end];
      const nextAspect = getUnitTreemapRowAspect(areas, index, end + 1, nextArea, side);
      if (nextAspect > aspect) break;
      rowArea = nextArea;
      aspect = nextAspect;
      end += 1;
    }

    if (columnsOnly && end < areas.length) {
      const restArea = areas.slice(end).reduce((sum, area) => sum + area, 0);
      if (restArea / side < UNIT_TREEMAP_COLUMN_MIN_THICKNESS) {
        rowArea += restArea;
        end = areas.length;
      }
    }

    const thickness = rowArea / side;
    // A full-height last column would squeeze single-unit tiles to a hairline,
    // so they get a free-orientation block at the foot of the column instead.
    let blockStart = end;
    if (columnsOnly && end === areas.length) {
      while (blockStart > index && areas[blockStart - 1] / thickness < UNIT_TREEMAP_COLUMN_MIN_TILE_LENGTH) blockStart -= 1;
    }

    let offset = 0;
    for (let item = index; item < blockStart; item += 1) {
      const length = areas[item] / thickness;
      rects.push(isColumn
        ? { x, y: y + offset, width: thickness, height: length }
        : { x: x + offset, y, width: length, height: thickness });
      offset += length;
    }
    if (blockStart < end) {
      layoutUnitTreemap(areas.slice(blockStart, end), thickness, side - offset)
        .forEach((rect) => rects.push({ ...rect, x: rect.x + x, y: rect.y + y + offset }));
    }

    if (isColumn) {
      x += thickness;
      freeWidth -= thickness;
    } else {
      y += thickness;
      freeHeight -= thickness;
    }
    index = end;
  }

  return rects;
}

// Rects are laid out one gap wider and taller than the canvas, so trimming the
// gap off each one keeps the outer tiles flush with the canvas edges. Every
// franchisee keeps at least a 1px tile on the smallest canvases, measured back
// from the tile's far edge so it never pokes past the canvas.
function getUnitTreemapTileBox(rect, gap) {
  const right = Math.round(rect.x + rect.width) - gap;
  const bottom = Math.round(rect.y + rect.height) - gap;
  const left = Math.min(Math.round(rect.x), right - 1);
  const top = Math.min(Math.round(rect.y), bottom - 1);
  return { left, top, width: right - left, height: bottom - top };
}

function unitTreemapBoxFits(box, min) {
  return box.width >= min.width && box.height >= min.height;
}

// Canvas boxes for every entry, in entry order. The first `mainCount` fill the
// main area. The rest get a strip along the right edge sized to their units,
// with a tighter gap so the single-unit franchisees stay visible.
function getUnitTreemapBoxes(width, height, mainCount) {
  const gap = UNIT_TREEMAP_GAP;
  const values = unitTreemapEntries.map((entry) => entry.unitCount);
  const mainValues = values.slice(0, mainCount);
  const stripValues = values.slice(mainCount);
  const outerWidth = width + gap;
  const outerHeight = height + gap;

  if (!stripValues.length) {
    return {
      boxes: layoutUnitTreemap(mainValues, outerWidth, outerHeight, true).map((rect) => getUnitTreemapTileBox(rect, gap)),
      strip: null
    };
  }

  const share = stripValues.reduce((sum, value) => sum + value, 0) / unitTreemapTotalUnits;
  const stripWidth = outerWidth * share;
  const mainRects = layoutUnitTreemap(mainValues, outerWidth - stripWidth, outerHeight, true);
  const strip = getUnitTreemapTileBox({ x: outerWidth - stripWidth, y: 0, width: stripWidth, height: outerHeight }, gap);
  const stripGap = UNIT_TREEMAP_STRIP_GAP;
  const stripBoxes = layoutUnitTreemap(stripValues, strip.width + stripGap, strip.height + stripGap, true)
    .map((rect) => getUnitTreemapTileBox(rect, stripGap))
    .map((box) => ({ ...box, left: box.left + strip.left, top: box.top + strip.top }));

  return {
    boxes: [...mainRects.map((rect) => getUnitTreemapTileBox(rect, gap)), ...stripBoxes],
    strip
  };
}

// The most franchisees whose main-area tiles can all show a name and unit
// count, with everyone after them in the strip. Columns can leave a mid-sized
// tile narrow, so each cut-off is tried rather than estimated from area.
function getUnitTreemapLayout(width, height) {
  for (let mainCount = unitTreemapEntries.length; mainCount > 0; mainCount -= 1) {
    const { boxes, strip } = getUnitTreemapBoxes(width, height, mainCount);
    const mainFits = boxes.slice(0, mainCount).every((box) => unitTreemapBoxFits(box, UNIT_TREEMAP_LABEL_MIN));
    const stripFits = !strip || strip.width >= UNIT_TREEMAP_STRIP_MIN_THICKNESS;
    if (mainFits && stripFits) return boxes;
  }

  return getUnitTreemapBoxes(width, height, 0).boxes;
}

function getTreemapBrandCount(owner) {
  if (typeof getOwnerFranchises === "function") return getOwnerFranchises(owner).length;
  return 0;
}

// One brand stays a light tint. The franchisee with the most brands reaches
// the full brand purple, with even steps in between.
function getUnitTreemapBrandTint(brandCount) {
  if (unitTreemapMaxBrands <= unitTreemapMinBrands) return 46;
  const span = (brandCount - unitTreemapMinBrands) / (unitTreemapMaxBrands - unitTreemapMinBrands);
  return Math.round(24 + span * 76);
}

function formatUnitTreemapBrands(count) {
  return `${count.toLocaleString()} ${count === 1 ? "brand" : "brands"}`;
}

function formatUnitTreemapShare(units) {
  if (!unitTreemapTotalUnits) return "0%";
  const share = (units / unitTreemapTotalUnits) * 100;
  return share > 0 && share < 1 ? "<1%" : `${Math.round(share)}%`;
}

function formatUnitTreemapUnits(units) {
  return `${units.toLocaleString()} ${units === 1 ? "unit" : "units"}`;
}

function getUnitTreemapTileMarkup(entry, index) {
  const delay = Math.min(index * 8, 320);
  const { owner, unitCount, brandCount } = entry;
  const tint = getUnitTreemapBrandTint(brandCount);
  const name = escapeTableHtml(owner.ownerName);

  return `
    <button
      class="ui-control unit-treemap-tile${tint >= 90 ? " is-strong" : ""}"
      type="button"
      data-tile-index="${index}"
      data-owner-index="${owner.originalIndex}"
      style="--unit-treemap-tint: ${tint}%; --unit-treemap-delay: ${delay}ms"
      aria-label="${name}: ${formatUnitTreemapUnits(unitCount)} (${formatUnitTreemapShare(unitCount)}), ${formatUnitTreemapBrands(brandCount)}. Open franchisee"
    >
      <span class="unit-treemap-tile-name">${name}</span>
      <span class="unit-treemap-tile-value" aria-hidden="true">${unitCount.toLocaleString()}</span>
    </button>
  `;
}

function getUnitTreemapLegendMarkup() {
  if (unitTreemapMaxBrands <= unitTreemapMinBrands) return "";

  return `
    <div class="unit-treemap-legend" aria-hidden="true">
      <span class="unit-treemap-legend-label">Brands</span>
      <span class="unit-treemap-legend-end">${unitTreemapMinBrands.toLocaleString()}</span>
      <span class="unit-treemap-legend-scale"></span>
      <span class="unit-treemap-legend-end">${unitTreemapMaxBrands.toLocaleString()}</span>
    </div>
  `;
}

function renderUnitTreemapChart() {
  if (!unitTreemapBody) return;
  hideUnitTreemapTooltip();

  unitTreemapBody.innerHTML = `
    <div
      class="unit-treemap-canvas is-entering"
      role="group"
      aria-label="Franchisees by units owned, shaded by number of brands"
    >
      ${unitTreemapEntries.map(getUnitTreemapTileMarkup).join("")}
    </div>
    <div class="unit-treemap-footer">
      <p class="unit-treemap-caption">Tile size shows units owned</p>
      ${getUnitTreemapLegendMarkup()}
    </div>
  `;
}

function renderUnitTreemap() {
  if (!unitTreemapBody) return;
  hideUnitTreemapTooltip();

  unitTreemapEntries = buildUnitTreemapEntries(getTreemapOwnerScope());
  unitTreemapTotalUnits = unitTreemapEntries.reduce((sum, entry) => sum + entry.unitCount, 0);
  unitTreemapMinBrands = unitTreemapEntries.reduce((min, entry) => Math.min(min, entry.brandCount), Infinity);
  unitTreemapMaxBrands = unitTreemapEntries.reduce((max, entry) => Math.max(max, entry.brandCount), 0);

  const ownerCount = unitTreemapEntries.length;
  if (unitTreemapSubtitle) {
    unitTreemapSubtitle.textContent = ownerCount
      ? `${ownerCount.toLocaleString()} ${ownerCount === 1 ? "franchisee institution" : "franchisee institutions"} owning ${formatUnitTreemapUnits(unitTreemapTotalUnits)}`
      : "No franchisees with units in the current view";
  }

  if (!ownerCount) {
    unitTreemapBody.innerHTML = `
      <div class="empty-state empty-state--fill unit-treemap-empty">
        <p class="empty-state__message">No franchisees match the current filters.</p>
      </div>
    `;
    return;
  }

  renderUnitTreemapChart();
}

function layoutUnitTreemapTiles() {
  const canvas = unitTreemapBody?.querySelector(".unit-treemap-canvas");
  if (!canvas) return;

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;

  const boxes = getUnitTreemapLayout(width, height);

  const tiles = [...canvas.querySelectorAll(".unit-treemap-tile")];
  tiles.forEach((tile, index) => {
    const box = boxes[index];
    if (!box) return;

    tile.style.left = `${box.left}px`;
    tile.style.top = `${box.top}px`;
    tile.style.width = `${box.width}px`;
    tile.style.height = `${box.height}px`;
    // Two name lines plus the value need about 68px of height. Below that the
    // name stays on one line so the unit count still fits underneath it.
    tile.classList.toggle("is-single-line", box.height < 68);
    tile.classList.toggle("is-compact", box.width < 76 || box.height < 52);
    const fitsLabel = unitTreemapBoxFits(box, UNIT_TREEMAP_LABEL_MIN);
    const fitsMiniLabel = unitTreemapBoxFits(box, UNIT_TREEMAP_MINI_LABEL_MIN);
    const fitsCount = unitTreemapBoxFits(box, UNIT_TREEMAP_COUNT_MIN);
    tile.classList.toggle("is-mini", !fitsLabel && fitsMiniLabel);
    tile.classList.toggle("is-count-only", !fitsMiniLabel && fitsCount);
    tile.classList.toggle("is-tiny", !fitsCount);
  });

  // A first word wider than the tile would split across both visible lines
  // ("Southpa" / "w"). Those tiles drop to one truncated line instead.
  const splitTiles = tiles.filter((tile) => (
    !tile.classList.contains("is-single-line") && unitTreemapNameSplitsFirstWord(tile.querySelector(".unit-treemap-tile-name"))
  ));
  splitTiles.forEach((tile) => tile.classList.add("is-single-line"));
}

function unitTreemapNameSplitsFirstWord(name) {
  const text = name?.firstChild;
  if (!(text instanceof Text)) return false;
  const range = document.createRange();
  range.setStart(text, 0);
  range.setEnd(text, text.data.search(/\s|$/));
  return range.getClientRects().length > 1;
}

function playUnitTreemapEntrance() {
  const canvas = unitTreemapBody?.querySelector(".unit-treemap-canvas");
  if (!canvas) return;
  window.requestAnimationFrame(() => canvas.classList.remove("is-entering"));
}

function openUnitTreemapOwner(ownerIndex) {
  unitTreemapModalApi.close();
  // The row action toggles, so skip it when this franchisee is already open.
  if (getActiveSidebarOwnerIndex() === ownerIndex) return;
  openFranchiseeFromTable(ownerIndex, { scrollTable: true });
}

let unitTreemapTooltip = null;
let unitTreemapTooltipTarget = null;

function getUnitTreemapTooltip() {
  if (!unitTreemapTooltip) {
    unitTreemapTooltip = document.createElement("div");
    unitTreemapTooltip.className = "filter-combobox-floating-tooltip is-over-modal unit-treemap-tooltip";
    unitTreemapTooltip.setAttribute("role", "tooltip");
    document.body.append(unitTreemapTooltip);
  }

  return unitTreemapTooltip;
}

function getUnitTreemapTooltipTile(node) {
  if (!(node instanceof Element) || !unitTreemapBody) return null;
  const tile = node.closest(".unit-treemap-tile");
  if (!tile || !unitTreemapBody.contains(tile)) return null;
  return tile;
}

function getUnitTreemapTooltipLogo(owner) {
  const logo = document.createElement("span");
  logo.className = "ui-tile logo unit-treemap-tooltip-logo";
  logo.setAttribute("aria-hidden", "true");
  logo.insertAdjacentHTML(
    "beforeend",
    window.WefranchFranchiseeLogo.getFranchiseeLogoFallbackMarkup({ visible: !owner.logoSrc })
  );

  if (owner.logoSrc) {
    const image = document.createElement("img");
    image.alt = "";
    image.src = owner.logoSrc;
    image.addEventListener("error", () => {
      image.style.display = "none";
      image.previousElementSibling?.classList.add(window.WefranchFranchiseeLogo.VISIBLE_CLASS);
    });
    logo.append(image);
  }

  return logo;
}

function fillUnitTreemapTooltip(tile) {
  const entry = unitTreemapEntries[Number(tile.dataset.tileIndex)];
  if (!entry) return false;

  const name = document.createElement("span");
  name.className = "unit-treemap-tooltip-name";
  name.textContent = entry.owner.ownerName;

  const detail = document.createElement("span");
  detail.className = "unit-treemap-tooltip-detail";
  detail.textContent = `${formatUnitTreemapUnits(entry.unitCount)}, ${formatUnitTreemapBrands(entry.brandCount)}`;

  const tooltip = getUnitTreemapTooltip();
  tooltip.replaceChildren(getUnitTreemapTooltipLogo(entry.owner), name, detail);
  unitTreemapTooltipTarget = tile;
  return true;
}

function positionUnitTreemapTooltip(anchorX, anchorTop, anchorBottom) {
  const tooltip = getUnitTreemapTooltip();
  window.fitTooltipToContent?.(tooltip);

  const tooltipRect = tooltip.getBoundingClientRect();
  const viewportPadding = 8;
  const left = Math.min(
    Math.max(viewportPadding, anchorX - (tooltipRect.width / 2)),
    window.innerWidth - tooltipRect.width - viewportPadding
  );
  let top = anchorTop - tooltipRect.height - 8;
  if (top < viewportPadding) {
    top = Math.min(window.innerHeight - tooltipRect.height - viewportPadding, anchorBottom + 8);
  }

  tooltip.style.left = `${Math.round(left)}px`;
  tooltip.style.top = `${Math.round(top)}px`;
}

function showUnitTreemapTooltipAtTile(tile) {
  if (!fillUnitTreemapTooltip(tile)) return;
  const tooltip = getUnitTreemapTooltip();
  tooltip.classList.add("is-visible");
  const rect = tile.getBoundingClientRect();
  positionUnitTreemapTooltip(rect.left + (rect.width / 2), rect.top, rect.bottom);
}

function hideUnitTreemapTooltip() {
  unitTreemapTooltipTarget = null;
  unitTreemapTooltip?.classList.remove("is-visible");
}

const unitTreemapModalApi = window.createProtoModal({
  overlay: unitTreemapModalOverlay,
  onOpen: renderUnitTreemap,
  onOpened: () => {
    layoutUnitTreemapTiles();
    playUnitTreemapEntrance();
  },
  onBeforeClose: hideUnitTreemapTooltip,
  deferHeightMeasurement: true,
  getFocusElement: () => unitTreemapModalOverlay?.querySelector(".proto-modal-close")
});

if (unitTreemapBody && typeof ResizeObserver === "function") {
  new ResizeObserver(() => {
    if (!unitTreemapModalApi.isVisible()) return;
    hideUnitTreemapTooltip();
    layoutUnitTreemapTiles();
  }).observe(unitTreemapBody);
}

// Follow the pointer: centring on the tile would park the tooltip far from the
// cursor on the large tiles.
unitTreemapBody?.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  const tile = getUnitTreemapTooltipTile(event.target);
  if (!tile) {
    hideUnitTreemapTooltip();
    return;
  }
  if (tile !== unitTreemapTooltipTarget && !fillUnitTreemapTooltip(tile)) return;
  getUnitTreemapTooltip().classList.add("is-visible");
  positionUnitTreemapTooltip(event.clientX, event.clientY - 6, event.clientY + 18);
});

unitTreemapBody?.addEventListener("pointerleave", hideUnitTreemapTooltip);

unitTreemapBody?.addEventListener("focusin", (event) => {
  const tile = getUnitTreemapTooltipTile(event.target);
  if (tile && tile.matches(":focus-visible")) showUnitTreemapTooltipAtTile(tile);
});

unitTreemapBody?.addEventListener("focusout", (event) => {
  if (!unitTreemapTooltipTarget) return;
  const relatedTarget = event.relatedTarget;
  if (relatedTarget instanceof Node && unitTreemapTooltipTarget.contains(relatedTarget)) return;
  hideUnitTreemapTooltip();
});

document.addEventListener("scroll", hideUnitTreemapTooltip, true);

unitTreemapBody?.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const tile = getUnitTreemapTooltipTile(event.target);
  if (!tile) return;
  const entry = unitTreemapEntries[Number(tile.dataset.tileIndex)];
  if (!entry) return;
  openUnitTreemapOwner(entry.owner.originalIndex);
});

showTreemapBtn?.addEventListener("click", () => {
  unitTreemapModalApi.open(showTreemapBtn);
});
