// Tampilan Rupiah: 1 satuan internal = Rp1.000.
export const rp = v => (v < 0 ? '-' : '') + 'Rp' + Math.abs(v * 1000).toLocaleString('id-ID');
// Mengubah angka uang (20 ke atas) di dalam kalimat. Persen dan "17-an" dibiarkan.
export const duit = t => String(t).replace(/(?<![\w.,])\d{2,}(?![\w%]|-an)/g, n => +n >= 20 ? rp(+n) : n);

