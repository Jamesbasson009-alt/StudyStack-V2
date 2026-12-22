import { jsPDF } from 'jspdf';
import { DAYS, PERIODS } from './timetableEvents.js';

const PREF_LABELS = {
  morning: 'Morning preference',
  afternoon: 'Afternoon preference',
  free_day: 'Free day preference',
  early_friday: 'Early Friday preference',
};

function hexToRgb(hex, fallback = [241, 245, 249]) {
  if (!hex || typeof hex !== 'string') return fallback;
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return fallback;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

// Built-in jsPDF Helvetica only covers Latin-1 (WinAnsi).
function pdfSafe(text) {
  return String(text ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '');
}

function measureCard(pdf, event, innerWidth, scale) {
  const titleFont = scale.titleFont;
  const bodyFont = scale.bodyFont;
  const lineH = scale.lineH;
  const padY = scale.cardPadY;
  const actCode = pdfSafe(event.activityCode || 'L');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(scale.badgeFont);
  const badgeW = Math.max(4.4, pdf.getTextWidth(actCode) + 2.2);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(titleFont);
  const titleLines = pdf.splitTextToSize(pdfSafe(event.title || ''), Math.max(10, innerWidth - badgeW - 1.5));

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(bodyFont);
  const roomText = pdfSafe(event.room || (event.venues || []).join(', ') || '');
  const roomLines = roomText ? pdf.splitTextToSize(roomText, innerWidth) : [];

  const metaText = pdfSafe([event.group, event.semester].filter(Boolean).join(' · '));
  const metaLines = metaText ? pdf.splitTextToSize(metaText, innerWidth) : [];

  const height =
    padY * 2 +
    titleLines.length * scale.titleLineH +
    (roomLines.length > 0 ? 0.5 + roomLines.length * lineH : 0) +
    (metaLines.length > 0 ? 0.4 + metaLines.length * scale.metaLineH : 0);

  return { titleLines, roomLines, metaLines, badgeW, actCode, height };
}

function computeLayout(pdf, schedule, clashingEventIds, colWidth, availableHeight, scale) {
  const cellPadX = scale.cellPadX;
  const cellPadY = scale.cellPadY;
  const cardPadX = scale.cardPadX;
  const cardGap = scale.cardGap;
  const innerWidth = Math.max(12, colWidth - cellPadX * 2 - cardPadX * 2);

  const rowLayouts = PERIODS.map((_, rowIndex) => {
    const cells = DAYS.map((__, colIndex) => {
      const slotEvents = (schedule[rowIndex] && schedule[rowIndex][colIndex]) || [];
      const hasClash = slotEvents.some((ev) => clashingEventIds.has(ev.id));
      const measuredCards = slotEvents.map((ev) => ({
        event: ev,
        isClashing: clashingEventIds.has(ev.id),
        layout: measureCard(pdf, ev, innerWidth, scale),
      }));

      let neededH = cellPadY * 2;
      if (hasClash) neededH += scale.clashBadgeH + cardGap;
      measuredCards.forEach((c, idx) => {
        neededH += c.layout.height;
        if (idx < measuredCards.length - 1) neededH += cardGap;
      });
      return { hasClash, cards: measuredCards, neededH };
    });

    const minH = Math.max(scale.minRowH, ...cells.map((c) => c.neededH));
    return { cells, height: minH };
  });

  const totalH = rowLayouts.reduce((sum, r) => sum + r.height, 0);

  // If the whole week fits comfortably on one page, expand rows to fill it cleanly.
  if (totalH < availableHeight) {
    const extra = availableHeight - totalH;
    const perRow = extra / rowLayouts.length;
    rowLayouts.forEach((r) => {
      r.height += perRow;
    });
  }

  return { rowLayouts, totalH };
}

function drawHeader(pdf, opts) {
  const {
    marginX,
    marginY,
    contentW,
    selectedSemester,
    schedulePreference,
    selectedModuleFilter,
    totalSessions,
    totalClashes,
  } = opts;

  const semLabel = selectedSemester === 'S1' ? 'Semester 1' : selectedSemester === 'S2' ? 'Semester 2' : 'Timetable';
  const prefLabel = PREF_LABELS[schedulePreference] || 'Weekly schedule';
  const metaParts = [
    semLabel,
    `${totalSessions} session${totalSessions === 1 ? '' : 's'}`,
    prefLabel,
  ];
  if (selectedModuleFilter && selectedModuleFilter !== 'ALL') {
    metaParts.push(`Focus: ${selectedModuleFilter}`);
  }

  // Brand title
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(14, 56, 104);
  pdf.text('StudyStack', marginX, marginY + 5.2);

  const brandW = pdf.getTextWidth('StudyStack');
  pdf.setFillColor(14, 56, 104);
  pdf.roundedRect(marginX + brandW + 2.5, marginY + 1.4, 7.2, 4.4, 0.8, 0.8, 'F');
  pdf.setFontSize(6.5);
  pdf.setTextColor(255, 255, 255);
  pdf.text('UP', marginX + brandW + 6.1, marginY + 4.45, { align: 'center' });

  // Subtitle line
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.2);
  pdf.setTextColor(71, 85, 105);
  pdf.text(pdfSafe(metaParts.join('  ·  ')), marginX, marginY + 10.2);

  // Right status pill
  const hasClash = totalClashes > 0;
  const statusText = hasClash
    ? `${totalClashes} clashing slot${totalClashes === 1 ? '' : 's'}`
    : 'Clash-free schedule';
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.5);
  const pillW = pdf.getTextWidth(statusText) + 7;
  const pillX = marginX + contentW - pillW;
  const pillY = marginY + 2.2;
  if (hasClash) {
    pdf.setFillColor(254, 242, 242);
    pdf.setDrawColor(252, 165, 165);
    pdf.setTextColor(185, 28, 28);
  } else {
    pdf.setFillColor(240, 253, 244);
    pdf.setDrawColor(187, 247, 208);
    pdf.setTextColor(22, 101, 52);
  }
  pdf.setLineWidth(0.25);
  pdf.roundedRect(pillX, pillY, pillW, 6.2, 1.2, 1.2, 'FD');
  pdf.text(statusText, pillX + pillW / 2, pillY + 4.2, { align: 'center' });

  // Divider rule
  pdf.setDrawColor(226, 232, 240);
  pdf.setLineWidth(0.35);
  pdf.line(marginX, marginY + 13, marginX + contentW, marginY + 13);
}

function drawColumnHeaders(pdf, startX, startY, timeColW, dayColW, headerH) {
  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(203, 213, 225);
  pdf.setLineWidth(0.25);

  // TIME header
  pdf.rect(startX, startY, timeColW, headerH, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.setTextColor(71, 85, 105);
  pdf.text('TIME', startX + timeColW / 2, startY + headerH / 2 + 1.0, { align: 'center' });

  // Day headers
  DAYS.forEach((day, i) => {
    const x = startX + timeColW + i * dayColW;
    pdf.setFillColor(248, 250, 252);
    pdf.rect(x, startY, dayColW, headerH, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.8);
    pdf.setTextColor(30, 41, 59);
    pdf.text(day.toUpperCase(), x + dayColW / 2, startY + headerH / 2 + 1.0, { align: 'center' });
  });
}

function drawFooter(pdf, marginX, pageW, pageH, marginY, pageNum, totalPages, dateStr) {
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6.8);
  pdf.setTextColor(148, 163, 184);
  const y = pageH - marginY + 4.5;
  pdf.text('Generated by StudyStack  ·  Check official UP portal for room updates', marginX, y);
  const rightText = totalPages > 1 ? `${dateStr}  ·  Page ${pageNum} of ${totalPages}` : dateStr;
  pdf.text(pdfSafe(rightText), pageW - marginX, y, { align: 'right' });
}

/**
 * Exports the full Mon–Fri weekly timetable as a crisp, vector landscape A4 PDF.
 * Never relies on DOM screenshots, scroll positions, or viewport width, so nothing gets cut off.
 */
export function exportTimetablePdf({
  schedule,
  clashingEventIds = new Set(),
  totalClashes = 0,
  totalSessions = 0,
  selectedSemester = '',
  schedulePreference = 'morning',
  selectedModuleFilter = 'ALL',
}) {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageW = pdf.internal.pageSize.getWidth(); // 297mm
  const pageH = pdf.internal.pageSize.getHeight(); // 210mm
  const marginX = 9;
  const marginY = 8;
  const contentW = pageW - marginX * 2; // 279mm
  const headerH = 14.5;
  const colHeaderH = 7;
  const footerReserve = 6;
  const availableGridH = pageH - marginY * 2 - headerH - colHeaderH - footerReserve; // ~166.5mm

  const timeColW = 16;
  const dayColW = (contentW - timeColW) / DAYS.length; // 52.6mm

  // Try comfortable scale first; if content is very tall, step down so it stays on 1 clean page when possible.
  const scales = [
    {
      titleFont: 7.4,
      titleLineH: 3.1,
      bodyFont: 6.2,
      lineH: 2.55,
      metaLineH: 2.35,
      badgeFont: 5.5,
      cellPadX: 1.3,
      cellPadY: 1.2,
      cardPadX: 1.8,
      cardPadY: 1.2,
      cardGap: 1.0,
      clashBadgeH: 3.2,
      minRowH: 13.8,
    },
    {
      titleFont: 6.6,
      titleLineH: 2.7,
      bodyFont: 5.5,
      lineH: 2.25,
      metaLineH: 2.05,
      badgeFont: 5.0,
      cellPadX: 1.1,
      cellPadY: 0.9,
      cardPadX: 1.5,
      cardPadY: 0.9,
      cardGap: 0.8,
      clashBadgeH: 2.9,
      minRowH: 11.5,
    },
    {
      titleFont: 6.0,
      titleLineH: 2.45,
      bodyFont: 5.1,
      lineH: 2.05,
      metaLineH: 1.9,
      badgeFont: 4.7,
      cellPadX: 0.9,
      cellPadY: 0.7,
      cardPadX: 1.3,
      cardPadY: 0.7,
      cardGap: 0.6,
      clashBadgeH: 2.6,
      minRowH: 10.0,
    },
  ];

  let chosenScale = scales[scales.length - 1];
  let layout = null;
  for (const s of scales) {
    const attempt = computeLayout(pdf, schedule, clashingEventIds, dayColW, availableGridH, s);
    layout = attempt;
    chosenScale = s;
    if (attempt.totalH <= availableGridH + 0.5) break;
  }

  // Group rows into pages without ever splitting a row across pages.
  const pages = [];
  let current = [];
  let usedH = 0;
  layout.rowLayouts.forEach((row, idx) => {
    if (current.length > 0 && usedH + row.height > availableGridH + 0.5) {
      pages.push(current);
      current = [];
      usedH = 0;
    }
    current.push({ period: PERIODS[idx], row });
    usedH += row.height;
  });
  if (current.length > 0) pages.push(current);

  const dateStr = new Date().toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  pages.forEach((pageRows, pageIdx) => {
    if (pageIdx > 0) pdf.addPage('a4', 'landscape');

    drawHeader(pdf, {
      marginX,
      marginY,
      contentW,
      selectedSemester,
      schedulePreference,
      selectedModuleFilter,
      totalSessions,
      totalClashes,
    });

    const gridTopY = marginY + headerH;
    drawColumnHeaders(pdf, marginX, gridTopY, timeColW, dayColW, colHeaderH);

    let cursorY = gridTopY + colHeaderH;

    pageRows.forEach(({ period, row }) => {
      const rowH = row.height;

      // Time cell
      pdf.setFillColor(248, 250, 252);
      pdf.setDrawColor(203, 213, 225);
      pdf.setLineWidth(0.2);
      pdf.rect(marginX, cursorY, timeColW, rowH, 'FD');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.2);
      pdf.setTextColor(71, 85, 105);
      pdf.text(period, marginX + timeColW / 2, cursorY + 4.4, { align: 'center' });

      // Day cells
      row.cells.forEach((cell, colIndex) => {
        const cellX = marginX + timeColW + colIndex * dayColW;

        if (cell.hasClash) {
          pdf.setFillColor(255, 241, 242);
          pdf.setDrawColor(239, 68, 68);
          pdf.setLineWidth(0.45);
        } else {
          pdf.setFillColor(255, 255, 255);
          pdf.setDrawColor(226, 232, 240);
          pdf.setLineWidth(0.2);
        }
        pdf.rect(cellX, cursorY, dayColW, rowH, 'FD');

        let cardY = cursorY + chosenScale.cellPadY;

        if (cell.hasClash) {
          const bw = 11;
          pdf.setFillColor(254, 226, 226);
          pdf.setDrawColor(252, 165, 165);
          pdf.setLineWidth(0.2);
          pdf.roundedRect(cellX + chosenScale.cellPadX, cardY, bw, chosenScale.clashBadgeH, 0.6, 0.6, 'FD');
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(Math.max(4.6, chosenScale.badgeFont - 0.3));
          pdf.setTextColor(185, 28, 28);
          pdf.text('CLASH', cellX + chosenScale.cellPadX + bw / 2, cardY + chosenScale.clashBadgeH - 0.85, { align: 'center' });
          cardY += chosenScale.clashBadgeH + chosenScale.cardGap;
        }

        cell.cards.forEach(({ event, isClashing, layout: card }) => {
          const cardX = cellX + chosenScale.cellPadX;
          const cardW = dayColW - chosenScale.cellPadX * 2;
          const cardH = Math.min(card.height, Math.max(4, cursorY + rowH - chosenScale.cellPadY - cardY));

          const bg = hexToRgb(event.theme?.bg, [239, 246, 255]);
          const border = isClashing ? [239, 68, 68] : hexToRgb(event.theme?.border, [191, 219, 254]);
          const ink = hexToRgb(event.theme?.text, [30, 64, 175]);

          pdf.setFillColor(bg[0], bg[1], bg[2]);
          pdf.setDrawColor(border[0], border[1], border[2]);
          pdf.setLineWidth(isClashing ? 0.35 : 0.2);
          pdf.roundedRect(cardX, cardY, cardW, cardH, 0.9, 0.9, 'FD');

          // Accent left stripe on clashing cards
          if (isClashing) {
            pdf.setFillColor(239, 68, 68);
            pdf.rect(cardX, cardY + 0.3, 0.9, Math.max(1, cardH - 0.6), 'F');
          }

          const textX = cardX + chosenScale.cardPadX + (isClashing ? 0.4 : 0);
          let lineY = cardY + chosenScale.cardPadY + chosenScale.titleLineH * 0.78;

          // Activity badge (top-right inside card)
          const badgeH = Math.max(2.9, chosenScale.titleLineH + 0.1);
          const badgeX = cardX + cardW - chosenScale.cardPadX - card.badgeW;
          const badgeY = cardY + chosenScale.cardPadY - 0.1;
          pdf.setDrawColor(ink[0], ink[1], ink[2]);
          pdf.setLineWidth(0.18);
          pdf.roundedRect(badgeX, badgeY, card.badgeW, badgeH, 0.5, 0.5, 'S');
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(chosenScale.badgeFont);
          pdf.setTextColor(ink[0], ink[1], ink[2]);
          pdf.text(card.actCode, badgeX + card.badgeW / 2, badgeY + badgeH - 0.75, { align: 'center' });

          // Module title
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(chosenScale.titleFont);
          pdf.setTextColor(ink[0], ink[1], ink[2]);
          card.titleLines.forEach((line) => {
            pdf.text(line, textX, lineY);
            lineY += chosenScale.titleLineH;
          });

          // Venue
          if (card.roomLines.length > 0) {
            lineY += 0.3;
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(chosenScale.bodyFont);
            pdf.setTextColor(15, 23, 42);
            card.roomLines.forEach((line) => {
              pdf.text(line, textX, lineY);
              lineY += chosenScale.lineH;
            });
          }

          // Group · Semester
          if (card.metaLines.length > 0) {
            lineY += 0.2;
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(Math.max(4.8, chosenScale.bodyFont - 0.6));
            pdf.setTextColor(ink[0], ink[1], ink[2]);
            card.metaLines.forEach((line) => {
              pdf.text(line, textX, lineY);
              lineY += chosenScale.metaLineH;
            });
          }

          cardY += card.height + chosenScale.cardGap;
        });
      });

      cursorY += rowH;
    });

    drawFooter(pdf, marginX, pageW, pageH, marginY, pageIdx + 1, pages.length, dateStr);
  });

  const semSuffix = selectedSemester ? `_${selectedSemester}` : '';
  pdf.save(`UP_Timetable${semSuffix}.pdf`);
}
