// Satu set ikon garis yang seragam.
const P = {bank:"M2 9L12 3L22 9ZM5 11V18M12 11V18M19 11V18M2 21H22", cart: 'M3 4h2l2.4 11h10l2.1-8H6M9 20h.01M17 20h.01', hammer: 'M14 5l5 5M12 7l5 5M13.5 8.5L4 18l2 2 9.500-9.500', dice: 'M5 4h14v15H5zM9 8h.01M15 15h.01M12 11.500h.01', check: 'M5 13l4 4L19 7', swap: 'M7 7h11l-3-3M17 17H6l3 3', map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2v14M15 6v14' };
export const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;

