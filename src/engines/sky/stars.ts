/** Bright stars, epoch 2000: right ascension (hours), declination (°), magnitude. */
export const STARS: Record<string, readonly [number, number, number]> = {
  // Saptarishi (the seven bright stars of the Great Bear)
  dubhe: [11.062, 61.75, 1.79], merak: [11.031, 56.38, 2.37], phecda: [11.897, 53.69, 2.44], megrez: [12.257, 57.03, 3.31],
  alioth: [12.9, 55.96, 1.77], mizar: [13.399, 54.93, 2.23], alkaid: [13.792, 49.31, 1.86],
  // Little Bear
  polaris: [2.53, 89.26, 1.98], yildun: [17.537, 86.59, 4.3], epsUmi: [16.766, 82.04, 4.2], zetaUmi: [15.734, 77.79, 4.3],
  etaUmi: [16.292, 75.76, 4.9], pherkad: [15.345, 71.83, 3], kochab: [14.845, 74.16, 2.08],
  // Cassiopeia
  schedar: [0.675, 56.54, 2.24], caph: [0.153, 59.15, 2.27], navi: [0.945, 60.72, 2.47], ruchbah: [1.43, 60.24, 2.68], segin: [1.907, 63.67, 3.35],
  // Orion
  betelgeuse: [5.919, 7.41, 0.5], rigel: [5.242, -8.2, 0.13], bellatrix: [5.419, 6.35, 1.64], mintaka: [5.533, -0.3, 2.23],
  alnilam: [5.604, -1.2, 1.69], alnitak: [5.679, -1.94, 1.77], saiph: [5.796, -9.67, 2.09],
  // Leo
  regulus: [10.139, 11.97, 1.36], etaLeo: [10.122, 16.76, 3.5], algieba: [10.333, 19.84, 2.01], adhafera: [10.278, 23.42, 3.4],
  rasElased: [9.764, 23.77, 2.98], zosma: [11.235, 20.52, 2.56], chertan: [11.237, 15.43, 3.3], denebola: [11.818, 14.57, 2.14],
  // Scorpius
  antares: [16.49, -26.43, 1.06], dschubba: [16.006, -22.62, 2.3], acrab: [16.091, -19.81, 2.6], fang: [15.981, -26.11, 2.9],
  alniyat: [16.353, -25.59, 2.9], tauSco: [16.598, -28.22, 2.8], larawag: [16.836, -34.29, 2.29], muSco: [16.864, -38.05, 3],
  zetaSco: [16.91, -42.36, 3.6], etaSco: [17.203, -43.24, 3.3], sargas: [17.622, -43, 1.87], iotaSco: [17.793, -40.13, 3],
  kappaSco: [17.708, -39.03, 2.4], shaula: [17.56, -37.1, 1.62],
  // Twins, Bull, Charioteer, Dogs
  castor: [7.577, 31.89, 1.58], pollux: [7.755, 28.03, 1.14], alhena: [6.629, 16.4, 1.93], mebsuta: [6.732, 25.13, 3.06], tejat: [6.383, 22.51, 2.87], wasat: [7.335, 21.98, 3.5],
  aldebaran: [4.599, 16.51, 0.85], elnath: [5.438, 28.61, 1.65], krittika: [3.791, 24.11, 1.6], tianguan: [5.627, 21.14, 3], hyadum: [4.33, 15.63, 3.6],
  capella: [5.278, 46, 0.08], menkalinan: [5.992, 44.95, 1.9], mahasim: [5.995, 37.21, 2.65], hassaleh: [4.95, 33.17, 2.69],
  sirius: [6.752, -16.72, -1.46], mirzam: [6.378, -17.96, 1.98], wezen: [7.14, -26.39, 1.84], adhara: [6.977, -28.97, 1.5], aludra: [7.402, -29.3, 2.45], procyon: [7.655, 5.22, 0.34],
  // Virgo, Boötes, Corvus and the southern sky
  spica: [13.42, -11.16, 0.98], porrima: [12.694, -1.45, 2.74], vindemiatrix: [13.036, 10.96, 2.83], arcturus: [14.261, 19.18, -0.05],
  izar: [14.75, 27.07, 2.37], muphrid: [13.911, 18.4, 2.68], rhoBoo: [14.531, 30.37, 3.6], seginus: [14.535, 38.31, 3], nekkar: [15.032, 40.39, 3.5], deltaBoo: [15.258, 33.31, 3.5],
  alphecca: [15.578, 26.71, 2.23], gienahCrv: [12.263, -17.54, 2.59], kraz: [12.573, -23.4, 2.65], algorab: [12.498, -16.52, 2.95], minkar: [12.169, -22.62, 3],
  alphard: [9.46, -8.66, 1.98], hadar: [14.064, -60.37, 0.61], rigil: [14.66, -60.83, -0.27], gacrux: [12.519, -57.11, 1.6], canopus: [6.399, -52.7, -0.74], corCaroli: [12.934, 38.32, 2.9],
  // Lyra, Eagle, Swan
  vega: [18.616, 38.78, 0.03], sheliak: [18.835, 33.36, 3.5], sulafat: [18.982, 32.69, 3.25], zetaLyr: [18.746, 37.6, 4.3], deltaLyr: [18.908, 36.9, 4.3],
  altair: [19.846, 8.87, 0.77], tarazed: [19.771, 10.61, 2.7], alshain: [19.922, 6.41, 3.7],
  deneb: [20.69, 45.28, 1.25], sadr: [20.37, 40.26, 2.23], aljanah: [20.77, 33.97, 2.48], fawaris: [19.75, 45.13, 2.87], albireo: [19.512, 27.96, 3.1],
  // Sagittarius
  kausAustralis: [18.403, -34.38, 1.85], kausMedia: [18.35, -29.83, 2.7], kausBorealis: [18.466, -25.42, 2.8], nunki: [18.921, -26.3, 2.05], ascella: [19.044, -29.88, 2.6], phiSgr: [18.761, -26.99, 3.2], alnasl: [18.097, -30.42, 3],
  // Pegasus, Andromeda and others
  markab: [23.079, 15.21, 2.49], scheat: [23.063, 28.08, 2.42], algenib: [0.22, 15.18, 2.83], alpheratz: [0.14, 29.09, 2.06], mirach: [1.162, 35.62, 2.05], almach: [2.065, 42.33, 2.1],
  hamal: [2.12, 23.46, 2], mirfak: [3.405, 49.86, 1.79], algol: [3.136, 40.96, 2.1], menkar: [3.038, 4.09, 2.5], diphda: [0.727, -17.99, 2.04], fomalhaut: [22.961, -29.62, 1.16], achernar: [1.629, -57.24, 0.46], enif: [21.736, 9.88, 2.4],
  rasalhague: [17.582, 12.56, 2.07], eltanin: [17.943, 51.49, 2.24], rastaban: [17.507, 52.3, 2.79], thuban: [14.073, 64.38, 3.65], edasich: [15.415, 58.97, 3.3], etaDra: [16.4, 61.51, 2.7], alderamin: [21.31, 62.59, 2.45], errai: [23.656, 77.63, 3.2],
};

/** Lines joined to make each pattern, and the stars its label sits between. */
export const FIGURES: Record<string, string[][]> = {
  saptarishi: [['dubhe', 'merak', 'phecda', 'megrez', 'dubhe'], ['megrez', 'alioth', 'mizar', 'alkaid']],
  littleBear: [['polaris', 'yildun', 'epsUmi', 'zetaUmi', 'kochab', 'pherkad', 'etaUmi', 'zetaUmi']],
  cassiopeia: [['caph', 'schedar', 'navi', 'ruchbah', 'segin']],
  orion: [['betelgeuse', 'bellatrix', 'mintaka', 'rigel', 'saiph', 'alnitak', 'betelgeuse'], ['mintaka', 'alnilam', 'alnitak']],
  leo: [['rasElased', 'adhafera', 'algieba', 'etaLeo', 'regulus', 'chertan', 'denebola', 'zosma', 'algieba'], ['zosma', 'chertan']],
  scorpius: [['acrab', 'dschubba', 'fang'], ['dschubba', 'alniyat', 'antares', 'tauSco', 'larawag', 'muSco', 'zetaSco', 'etaSco', 'sargas', 'iotaSco', 'kappaSco', 'shaula']],
  twins: [['castor', 'mebsuta', 'tejat'], ['pollux', 'wasat', 'alhena'], ['castor', 'pollux']],
  bull: [['elnath', 'aldebaran', 'hyadum'], ['aldebaran', 'tianguan']],
  charioteer: [['capella', 'menkalinan', 'mahasim', 'elnath', 'hassaleh', 'capella']],
  bigDog: [['mirzam', 'sirius', 'wezen', 'adhara'], ['wezen', 'aludra']],
  virgo: [['spica', 'porrima', 'vindemiatrix']],
  bootes: [['muphrid', 'arcturus', 'izar', 'deltaBoo', 'nekkar', 'seginus', 'rhoBoo', 'arcturus']],
  crow: [['gienahCrv', 'algorab', 'kraz', 'minkar', 'gienahCrv']],
  lyre: [['vega', 'zetaLyr', 'sheliak', 'sulafat', 'deltaLyr', 'zetaLyr']],
  eagle: [['tarazed', 'altair', 'alshain']],
  swan: [['deneb', 'sadr', 'albireo'], ['fawaris', 'sadr', 'aljanah']],
  archer: [['alnasl', 'kausMedia', 'kausAustralis', 'ascella', 'nunki', 'phiSgr', 'kausBorealis', 'kausMedia', 'phiSgr', 'ascella']],
  pegasus: [['markab', 'scheat', 'alpheratz', 'algenib', 'markab'], ['alpheratz', 'mirach', 'almach']],
};

/** Stars with a name worth learning, most useful first. */
export const NAMED = [
  'polaris', 'dubhe', 'mizar', 'kochab', 'sirius', 'arcturus', 'capella', 'vega', 'rigel', 'betelgeuse', 'spica', 'antares', 'regulus', 'aldebaran',
  'pollux', 'procyon', 'altair', 'deneb', 'krittika', 'shaula', 'fomalhaut', 'canopus', 'schedar', 'alphard',
];
