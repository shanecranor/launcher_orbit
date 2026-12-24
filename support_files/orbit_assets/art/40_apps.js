// Orbit app artwork. Small pictures leave room for a one-pixel ink outline.
// Draw the 8px glyph, 16px library sprite and 32px tile at their native sizes.
const APP_ICONS = [];
function app(title, glyph, pixels, tile) {
  const id = title.toLowerCase().replace(/[ -]/g, '_');
  if (glyph.length !== 8 || glyph.some(row => !/^[.#+]{8}$/.test(row)) ||
      pixels.length !== 14 || pixels.some(row => !/^[.k01234wbaALsSegGYrRqoOp]{14}$/.test(row)))
    throw new Error('Bad app art for ' + title);
  G('app_' + id, glyph);
  const small = new SB(16, 16).paste(pixels, 1, 1).outline().done();
  APP_ICONS.push({id, title, small, large: tile.outline().done()});
}

app('2048', [
  '###.+++.', '#.#.+.+.', '###.+++.', '........',
  '+++.###.', '+.+.#.#.', '+++.###.', '........',
], [
  '.YYYYY..LLLLL.',
  'YgggggGLaaaaaA',
  'YgkkkgGLkakaaA',
  'YgggkgGLkakaaA',
  'YgkkkgGLkkkkaA',
  'YgkgggGLaakaaA',
  'GgkkkgGAaakaaA',
  '.GGGGG..AAAAA.',
  '.33333..ppppp.',
  '3111112pokkkoO',
  '3111112pokokoO',
  '3111112pokkkoO',
  '3111112pokokoO',
  '.22222.OokkkoO',
], new SB(32,32)
  .fill(2,2,28,28,'1').bevel('1','3','0')
  .fill(3,3,12,12,'g').bevel('g','Y','G')
  .fill(17,3,12,12,'a').bevel('a','L','A')
  .fill(3,17,12,12,'2').bevel('2','3','1')
  .fill(17,17,12,12,'o').bevel('o','p','O')
  .paste(['.kkkk.','kk..kk','....kk','...kk.','..kk..','.kk...','kk....','kkkkkk'],6,5)
  .paste(['....kk..','...kkk..','..kkkk..','.kk.kk..','kk..kk..','kkkkkkkk','....kk..','....kk..'],19,5)
  .paste(['.kkkk.','kk..kk','kk..kk','.kkkk.','kk..kk','kk..kk','kk..kk','.kkkk.'],20,19)
  .fill(6,22,6,2,'3').fill(8,20,2,6,'3'));

app('Alchemy', [
  '..####..', '...##...', '...##...', '..#..#..',
  '.#..++#.', '.#++++#.', '#++++++#', '.######.',
], [
  '.....YggG.....',
  '....e3333s....',
  '.....3kk2..p..',
  '.....3kk2.....',
  '..o..3kk2.....',
  '....3kkkk2....',
  '...3wkkkkk2...',
  '..3wkkppook2..',
  '..3kppooOook2.',
  '.3wooOoooook2.',
  '.3koooopooOk2.',
  '.3koOooooOOk2.',
  '..eOOOOOOOOS..',
  '...essssssS...',
], new SB(32,32)
  .fill(12,2,8,5,'g').bevel('g','Y','G')
  .poly([[12,7],[20,7],[20,13],[28,24],[28,27],[25,30],[7,30],[4,27],[4,24],[12,13]],'s')
  .bevel('s','e','S').poly([[14,8],[18,8],[18,14],[26,25],[25,27],[7,27],[6,25],[14,14]],'k')
  .fill(10,6,12,3,'3').bevel('3','w','2')
  .poly([[11,19],[15,19],[19,17],[21,18],[26,25],[25,27],[7,27],[6,25]],'o').bevel('o','p','O')
  .line(7,22,11,16,'w').set(7,24,'w').disc(13,22,1.5,'O').disc(19,23,2,'p')
  .disc(25,10,2.2,'o').set(24,9,'p').disc(7,13,1.3,'o').set(22,3,'p'));

app('Blop', [
  '........', '##.+..+.', '########', '#......#',
  '#.#.#.##', '#.#.#.##', '#.#.#.##', '########',
], [
  '..............',
  '.333333333332.',
  '32a1g1000poo21',
  '32A1G1000OOO21',
  '3ssssssssssss1',
  '3wkwwkwwwwkww1',
  '3wkwwkw3wwkww1',
  '3wkwwkw3wwkww1',
  '3wkwwkw3wwkww1',
  '3w2ww2w2ww2ww1',
  '33233232332331',
  '.111111111111.',
  '..............',
  '..............',
], new SB(32,32)
  .fill(1,5,30,22,'2').bevel('2','3','1')
  .fill(3,7,26,6,'0').fill(18,8,10,4,'k')
  .disc(6,10,2,'a').set(5,8,'L').disc(11,10,2,'g').set(10,8,'Y')
  .fill(14,9,2,2,'s').line(19,10,21,10,'o').line(22,9,22,11,'o').line(23,11,25,9,'o')
  .fill(3,14,26,11,'1')
  .map((x,y) => x>=4 && x<28 && y>=14 && y<24 && x%4!==3 ? (y===23?'3':'w') : null)
  .map((x,y) => x>=6 && x<=24 && x!==14 && x!==15 && y>=14 && y<20 && (x%4===2 || x%4===3) ? (x%4===2?'0':'k') : null)
  .fill(5,25,3,1,'a').fill(9,25,3,1,'s'));

app('Chess', [
  '...#.#..', '..#####.', '.#..###.', '.######.',
  '...###..', '..####..', '.++++++.', '.######.',
], [
  '.....w..e.....',
  '.....wwwe3....',
  '....wwwww3s...',
  '...wwkwwwe3...',
  '..wwwwwwwess..',
  '.wwwwwwww3es..',
  '.w3e..www3es..',
  '......wwe3s...',
  '.....wwe33....',
  '....wwe33s....',
  '...wweeee3s...',
  '...YggggggG...',
  '..w33333333s..',
  '..essssssssS..',
], new SB(32,32)
  .poly([[11,6],[11,1],[16,5],[21,2],[21,6],[26,10],[28,18],[24,15],[25,21],[21,19],[22,24],[9,24],[13,18],[14,14],[6,18],[3,15],[6,11]],'s')
  .poly([[11,6],[11,1],[16,5],[20,4],[23,9],[23,16],[20,20],[22,24],[8,24],[14,18],[14,14],[6,18],[3,15],[6,11]],'3')
  .poly([[11,6],[11,1],[16,5],[20,9],[20,15],[16,19],[14,23],[8,24],[14,18],[15,13],[6,17],[3,15],[6,11]],'w')
  .fill(11,8,3,2,'k').set(11,10,'k').set(6,14,'2').line(14,14,17,11,'2')
  .fill(8,22,15,3,'g').bevel('g','Y','G').fill(6,25,19,5,'3').bevel('3','w','2').fill(5,28,21,2,'s'));

app('CoralFlower', [
  '...++...', '.#.++.#.', '..####..', '++#..#++',
  '..####..', '.#.++.#.', '...##.#.', '...###..',
], [
  '.....LaaL.....',
  '..LL.aaaa.LL..',
  '.LaaAaaaaAaaL.',
  '.LaAaAaaAaAaL.',
  '..aAAYYYYAaa..',
  'LaaaYggggYaaaL',
  'aaaAYgwwgYAaaa',
  'AaaAYggggYAaaA',
  '.AAAaGGGGaAAA.',
  '...LaaAAaaL...',
  '.poLaaAAaaLop.',
  '..oOAAooAAOo..',
  '...ooOooOoo...',
  '......OO......',
], (() => {
  const s=new SB(32,32);
  s.poly([[3,21],[12,23],[16,29],[22,23],[30,21],[25,29],[16,31],[7,29]],'o').bevel('o','p','O');
  for (const [x,y] of [[16,7],[24,11],[25,19],[20,23],[12,23],[7,19],[8,11]])
    s.disc(x,y,5,'A').disc(x,y-1,4.4,'a').line(x-2,y-4,x,y-4,'L').set(x-3,y-3,'L');
  return s.disc(16,15,6,'A').disc(16,14,5,'g').bevel('g','Y','G')
    .fill(14,12,2,2,'w').set(18,14,'Y').set(16,16,'G');
})());

// The three Drift modes use a pair of fish, a phone display, and a single fish.
function smallFish(s, x, y, flip, body, hi, lo) {
  const colors = {c: body, h: hi, l: lo, k: 'k'};
  const rows=['......hh.......','.....hccccc....','hh..hccccchhc..','.cchccccchkkhc.',
    '.cccccclcchhcc.','.llcclllcccccl.','lc..lllllllll..','......ll.......'];
  for (let j=0;j<rows.length;j++) for (let i=0;i<rows[j].length;i++) {
    const c=rows[j][i];
    if (c!=='.') s.set(x+(flip?14-i:i),y+j,colors[c]);
  }
  return s;
}

app('Drift Party', [
  '#.###...', '.###.#..', '#.###...', '........',
  '...+++.+', '..+.+++.', '...+++.+', '........',
], [
  '....LL........',
  'L..LaaaL......',
  '.aLaaaawa.....',
  '.aaaaaaka.....',
  'a..AaaaaA...e.',
  '....AAA.......',
  '..............',
  '..p.....eee...',
  '.......eesss.e',
  '......ewsssss.',
  '.....ssksssss.',
  '......SSssss.S',
  '........SSS...',
  '..............',
], (() => {
  const s=new SB(32,32);
  smallFish(s,2,5,false,'a','L','A');
  smallFish(s,15,18,true,'s','e','S');
  return s.disc(21,6,1.6,'o').set(20,5,'p').set(24,3,'s')
    .disc(10,18,1.6,'s').set(9,17,'e').set(7,15,'s');
})());

app('Game Boy', [
  '.######.', '.#++++#.', '.#+..+#.', '.#++++#.',
  '.######.', '.##..+#.', '.#...+#.', '.#####..',
], [
  '..wwwwwwwwww..',
  '.w33333333332.',
  '.w1kkkkkkkk12.',
  '.w1gYYYYYYg12.',
  '.w1gYggYYgg12.',
  '.w1gYgggggg12.',
  '.w1gGGGGGGg12.',
  '.w1kkkkkkkk12.',
  '.w33k33333332.',
  '.w3kkk333aa32.',
  '.w33k33aaAA32.',
  '.w33333AA3322.',
  '.w3331121132..',
  '..222222222...',
], new SB(32,32)
  .poly([[6,2],[26,2],[26,25],[21,30],[5,30],[5,3]],'3').bevel('3','w','2')
  .fill(7,5,18,12,'1').bevel('1','0','2')
  .fill(10,6,12,9,'g').bevel('g','Y','G')
  .line(11,10,14,7,'Y').line(12,11,16,7,'Y')
  .fill(8,9,1,1,'a').fill(10,19,3,7,'k').fill(8,21,7,3,'k')
  .fill(11,20,1,2,'2').fill(9,22,2,1,'2')
  .disc(22,21,2.2,'a').disc(18,23,2.2,'a').bevel('a','L','A')
  .line(12,28,14,27,'1').line(16,28,18,27,'1'));

app('Guitar Audio Tools', [
  '......##', '.....###', '..#.+...', '.##+.#..',
  '##+###..', '#..##...', '####....', '.##.....',
], [
  '...........YYY',
  '.........3gYYY',
  '..........ggg.',
  '..........YG3.',
  '.....LL..YG...',
  '....LA..YG....',
  '...LaA.YG.....',
  '...aaaYGLL....',
  '..akkkGaA.....',
  '.LakkkaaA.....',
  'LwakkkaA......',
  'LawaaaA.......',
  'LaawaA........',
  '.LAAAA........',
], new SB(32,32)
  .poly([[2,20],[7,16],[8,12],[14,9],[13,14],[17,18],[22,17],[19,23],[15,24],[12,29],[6,30],[2,26]],'a')
  .bevel('a','L','A').disc(9,22,6,'a')
  .poly([[9,20],[12,14],[16,18],[14,23],[10,25]],'L')
  .line(10,20,25,5,'G').line(11,21,26,6,'G').line(12,21,26,7,'g').line(10,19,24,5,'Y')
  .poly([[22,6],[27,1],[31,2],[30,6],[26,10]],'g').bevel('g','Y','G')
  .line(23,3,24,4,'w').line(21,5,22,6,'w').line(28,8,29,9,'w').line(26,10,27,11,'w')
  .disc(10,21,3.3,'g').disc(10,21,2.4,'k').line(4,22,8,26,'w').set(13,25,'Y'));

app('Music', [
  '...#####', '...#..+#', '...####+', '...#...#',
  '...#..##', '.###.###', '###...#.', '.#......',
], [
  '..........ee..',
  '.......eesss..',
  '....eessssss..',
  '...esssssSSs..',
  '...essSS..Ss..',
  '...eS.....Ss..',
  '...eS.....Ss..',
  '...eS....LLs..',
  '...eS...Laaa..',
  '..LLS...aaaA..',
  '.Laaa....AA...',
  '.aaaA.........',
  '..AA..........',
  '..............',
], new SB(32,32)
  .poly([[9,6],[28,2],[28,22],[25,22],[25,9],[12,12],[12,25],[9,25]],'s')
  .bevel('s','e','S').line(11,8,25,5,'e')
  .disc(7,25,5,'a').disc(23,21,5,'a').bevel('a','L','A')
  .line(4,23,6,22,'w').line(20,19,22,18,'w'));

app('Neon Snake', [
  '....###.', '.####.#.', '.#..###.', '.#......',
  '.#######', '.......#', '.++..###', '.++.....',
], [
  '......pppppp..',
  '..ppppoowwoowp',
  '.poooooowkoowO',
  '.poOOOOooooooO',
  '.poO..OOOOOOO.',
  '.poO..........',
  '.poopppppppp..',
  '..Oooooooooop.',
  '...OOOOOOOooO.',
  '..Laa......oO.',
  '.LaaaA...ppop.',
  '.LaaaA..ooooO.',
  '..AAA..OOOOO..',
  '..............',
], new SB(32,32)
  .fill(3,6,16,6,'o').fill(3,8,6,12,'o')
  .fill(5,15,21,6,'o').fill(23,16,6,11,'o')
  .poly([[12,28],[24,24],[29,24],[27,30],[18,30]],'o')
  .bevel('o','p','O').fill(15,2,14,12,'o').bevel('o','p','O')
  .fill(17,5,4,5,'w').fill(24,5,4,5,'w').fill(19,7,2,3,'k').fill(26,7,2,3,'k')
  .line(21,11,26,11,'O').fill(10,7,2,4,'O').fill(4,13,4,2,'O')
  .fill(11,16,2,4,'O').fill(19,16,2,4,'O').fill(24,22,4,2,'O')
  .disc(7,26,4,'a').bevel('a','L','A').fill(5,24,2,2,'w').line(8,22,10,21,'p'));

app('Piano Tiles', [
  '...++...', '...++...', '.+....+.', '.+....+.',
  '########', '#.##.###', '#.##.###', '########',
], [
  '......LLL.....',
  '......Laa.....',
  '......AAA.eee.',
  '.YYY......ess.',
  '.Ygg......ess.',
  '.GGG......SSS.',
  '..............',
  'wwkkkkwwkkkkww',
  'wwk00kwwk00kww',
  'wwk00kwwk00kww',
  'wwkkkkwwkkkkww',
  'wwwwkwwwwkwwww',
  'wwwwkwwwwkwwww',
  '3333k3333k3333',
], new SB(32,32)
  .fill(13,2,6,8,'a').bevel('a','L','A')
  .fill(22,7,6,7,'s').bevel('s','e','S')
  .fill(4,10,6,5,'g').bevel('g','Y','G')
  .fill(2,17,28,13,'0')
  .fill(3,17,8,12,'w').fill(12,17,8,12,'w').fill(21,17,8,12,'w')
  .fill(3,27,8,2,'3').fill(12,27,8,2,'3').fill(21,27,8,2,'3')
  .fill(9,17,5,7,'k').fill(18,17,5,7,'k')
  .fill(10,17,3,5,'1').fill(19,17,3,5,'1')
  .fill(10,21,3,1,'2').fill(19,21,3,1,'2'));

app('PICO-8', [
  '########', '#+..+#.#', '#.++...#', '#.+....#',
  '#.++...#', '#+..+#.#', '########', '..####..',
], [
  '.eeeeeeeeeeee.',
  'esSSSSSSSSSSsS',
  'esSkkggggkkSsS',
  'esSkgkkkkgkSsS',
  'esSkgkkkkgkSsS',
  'esSkkggggkkSsS',
  'esSkgkkkkgkSsS',
  'esSkgkkkkgkSsS',
  'esSkkggggkkSsS',
  'esSSSSSSSSSSsS',
  '.YggLLaaesseS.',
  '..1111111111..',
  '..1gkgkgkgk1..',
  '..0000000000..',
], new SB(32,32)
  .fill(6,22,20,8,'1').bevel('1','3','0')
  .fill(9,26,14,3,'g').map((x,y,c) => c==='g' && x%3===2 ? 'k' : null)
  .fill(3,3,26,22,'s').bevel('s','e','S')
  .fill(5,5,22,16,'k')
  .fill(5,22,6,2,'g').fill(11,22,5,2,'a').fill(16,22,6,2,'o').fill(22,22,5,2,'e')
  .fill(12,7,8,12,'g').fill(14,9,4,3,'k').fill(14,14,4,3,'k')
  .fill(12,7,1,1,'k').fill(19,7,1,1,'k').fill(12,18,1,1,'k').fill(19,18,1,1,'k')
  .fill(7,12,3,2,'a').fill(8,11,1,4,'a').fill(22,12,3,2,'e').fill(23,11,1,4,'e'));

app('Recorder', [
  '...++...', '..++++..', '..++++..', '#.++++.#',
  '#..++..#', '.######.', '...##...', '..####..',
], [
  '.....Laaa.....',
  '....LaaaAa....',
  '....LaAAaA....',
  '....LaaaAA....',
  '....LaAAaA....',
  '..3.LaaaAA.3..',
  '..3.LaaaAA.3..',
  '..3..AAAA..3..',
  '..e3......3e..',
  '...e333333e...',
  '......ss......',
  '......ss......',
  '....e3333s....',
  '...sSSSSSSs...',
], new SB(32,32)
  .disc(16,8,6,'a').disc(16,15,6,'a').fill(10,8,12,7,'a').bevel('a','L','A')
  .line(12,8,12,15,'L').fill(14,7,6,1,'A').fill(14,10,6,1,'A').fill(14,13,6,1,'A')
  .ring(16,15,8,10,'s',0.25,0.75).fill(6,11,2,5,'e').fill(24,11,2,5,'s')
  .fill(14,24,4,5,'s').fill(14,24,1,5,'e').fill(9,28,14,3,'s').bevel('s','e','S'));

app('Retro Arcade', [
  '.######.', '.#++++#.', '.#....#.', '.#.+..#.',
  '.####.#.', '##+.++.#', '#.####.#', '########',
], [
  '..LLLLLLLLLL..',
  '.LaaaaaaaaaaA.',
  '.aYYYYYYYYYYA.',
  '.AkkkkkkkkkkA.',
  '..1SSSSSSSS1..',
  '..1SLSSSSYS1..',
  '..1SSSSgSSS1..',
  '..1SeSSSSSS1..',
  '..1kkkkkkkk1..',
  '.3kaak22L2g23.',
  '32kkkkkkkkkk22',
  'AAaaaaaaaaaaAA',
  '.AaakkkkkkaaA.',
  '.AAkkkkkkkkAA.',
], new SB(32,32)
  .fill(4,2,24,28,'a').bevel('a','L','A')
  .fill(6,3,20,4,'g').bevel('g','Y','G')
  .fill(10,4,12,1,'w').fill(5,8,22,14,'k')
  .fill(7,9,18,11,'S').bevel('S','s','0')
  .line(9,13,11,11,'e').line(10,14,13,11,'s')
  .paste(['..g..','.gYg.','gYYYg','..g..'],16,13)
  .fill(9,17,5,1,'L').fill(22,11,1,1,'w')
  .poly([[5,21],[27,21],[30,26],[2,26]],'3')
  .fill(2,26,28,2,'1').fill(6,28,20,2,'A')
  .fill(10,20,2,5,'k').disc(11,20,2.5,'a').bevel('a','L','A')
  .fill(18,23,3,2,'g').fill(23,22,3,2,'a').fill(12,28,8,2,'k'));

app('Sunset Rush', [
  '..++++..', '.++++++.', '..++++..', '...##...',
  '..#..#..', '.#.++.#.', '#..++..#', '.##..##.',
], [
  '.....YYYY.....',
  '...YYggggYY...',
  '..YggggggggY..',
  '..gggggggggg..',
  '...gaaaaaag...',
  '..aLLLLLLLLa..',
  '.sSAaaaaaaASs.',
  'eSSwwwwwwwwSSe',
  '..wSssssssSw..',
  '.wLaaaaaaaALw.',
  'wLwwaaaaaawwAw',
  '.aAAkkkkkkAAA.',
  '.0kkAaaaaAkk0.',
  '.00........00.',
], new SB(32,32)
  .disc(16,12,10.5,'g').bevel('g','Y','G')
  .map((x,y,c) => c==='g' && y>=10 ? (y===11 || y===15 ? 'k' : y>=13 ? 'a' : 'L') : null)
  .poly([[1,18],[6,12],[11,17],[16,15],[21,17],[26,11],[31,17],[31,20],[1,20]],'S')
  .line(1,18,6,12,'s').line(22,16,26,11,'e')
  .poly([[11,16],[21,16],[31,30],[1,30]],'0')
  .line(12,16,1,29,'w').line(19,16,30,29,'w')
  .poly([[5,23],[9,17],[23,17],[27,23],[27,28],[5,28]],'a').bevel('a','L','A')
  .poly([[8,22],[10,18],[22,18],[24,22]],'S')
  .line(10,18,22,18,'e').line(11,19,9,21,'s').line(13,19,11,21,'s')
  .fill(5,22,22,1,'L').fill(6,23,6,2,'g').fill(20,23,6,2,'g')
  .fill(7,23,3,1,'Y').fill(21,23,3,1,'Y').fill(13,24,6,2,'k')
  .fill(6,27,4,3,'k').fill(22,27,4,3,'k').fill(12,27,8,1,'3'));

app('Walkie Talkie', [
  '.#...+..', '.#....+.', '.#####..', '.#+++#..',
  '.#####..', '.#.#.#..', '.#.#.#..', '.#####..',
], [
  '..3.......e...',
  '..3.....e..e..',
  '..2......e..e.',
  '..2...333...s.',
  '.eesssssss....',
  '.s0000000S....',
  '.s0poooo0S....',
  '.s0000000Sa...',
  '.s3333333SA...',
  '.s3kkkkk3S....',
  '.s3333333S....',
  '.s3kkkkk3S....',
  '.s3333333S....',
  '..SSSSSSS.....',
], new SB(32,32)
  .fill(5,2,3,11,'2').bevel('2','3','1').fill(15,8,6,4,'2').bevel('2','3','1')
  .ring(17,13,5.5,7.5,'s',0.025,0.22).ring(17,13,10,12,'e',0.025,0.22)
  .fill(3,11,20,20,'s').bevel('s','e','S').fill(22,15,2,6,'a').set(22,15,'L')
  .fill(5,13,16,7,'k').fill(7,15,12,3,'o').fill(8,15,2,3,'O').fill(11,16,1,2,'O')
  .fill(6,22,14,1,'k').fill(6,24,14,1,'k').fill(6,26,14,1,'k').fill(6,28,14,1,'k'));

app('Wordle', [
  '#......#', '#......#', '#..##..#', '#..##..#',
  '.##..##.', '........', '++.++.++', '++.++.++',
], [
  '.pppppppppppp.',
  'pooooooooooooO',
  'pokkooooookkoO',
  'pokkooooookkoO',
  'pokkookkookkoO',
  'pokkookkookkoO',
  'pookkkkkkkkooO',
  'pookkkookkkooO',
  'poookkookkoooO',
  '.OOOOOOOOOOOO.',
  '..............',
  'YggG.3332.pppo',
  'YggG.3221.pooO',
  'GGGG.2111.OOOO',
], new SB(32,32)
  .fill(3,2,26,20,'o').bevel('o','p','O')
  .poly([[6,6],[10,6],[12,15],[15,9],[17,9],[20,15],[22,6],[26,6],[23,18],[19,18],[16,13],[13,18],[9,18]],'k')
  .fill(3,24,8,6,'g').bevel('g','Y','G')
  .fill(12,24,8,6,'2').bevel('2','3','1')
  .fill(21,24,8,6,'o').bevel('o','p','O'));
