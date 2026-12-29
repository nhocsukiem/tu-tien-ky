// ===== TÀI NGUYÊN HÌNH ẢNH =====
// Muốn đổi ảnh: thay file trong thư mục img/ (giữ nguyên tên) hoặc sửa đường dẫn ở đây.
// Ảnh có chữ đã in sẵn trên thẻ (card) thì game không hiện thêm tiêu đề.
const JOURNAL_ICONS=new Set(['fortune','herb','treasure','cultivation','alchemy','injury','healing','encounter','tribulation','breakthrough','adverse','ordinary']);
const JOURNAL_GROUPS={encounter:'encounter',rescue:'encounter',trade:'treasure',ancient_site:'treasure',discovery:'fortune',omen:'fortune',spirit_vein:'fortune',wilderness_hazard:'adverse'};
const JOURNAL_CATEGORIES={alchemy:'alchemy',plant:'herb',quan:'cultivation',cultivation:'cultivation',comprehension:'cultivation',resonance:'fortune'};
JOURNAL_ICONS.add('drought');
// Old saves and legacy event callbacks have only the narrated outcome.
// Specific outcomes precede generic references to ingredients or cultivation.
const JOURNAL_TEXT_RULES=[
  ['drought',/đại hạn|hạn hán/i],
  ['healing',/thuyên giảm|thương thế giảm|khỏi hẳn|hồi phục thương|chữa khỏi/i],
  ['injury',/bị thương|trọng thương|trúng độc|độc khí|tổn thương/i],
  ['fortune',/sao băng|kỳ ngộ|cơ duyên|tình cờ phát hiện/i],
  ['tribulation',/lôi kiếp|thiên kiếp/i],
  ['breakthrough',/đột phá thành công|pháp trận|hộ pháp trận|phi thăng/i],
  ['encounter',/nghe tin|đạo hữu|cao nhân|chỉ điểm|luận đạo|lời đồn/i],
  ['alchemy',/luyện đan|lò đan|đan thành|luyện thành công/i],
  ['herb',/hái được|thu hoạch|linh thảo|linh dược/i],
  ['adverse',/bị cướp|bị truy sát|mất .*tu vi/i],
  ['treasure',/linh thạch|bảo vật|tàn quyển|túi trữ vật/i],
  ['cultivation',/tu vi|đường tu hành|ngộ đạo|linh khí/i]
];
function journalKind(source,color,text=''){
  if(/đại hạn|hạn hán/i.test(text))return 'drought';
  if(source!=='ordinary'&&JOURNAL_ICONS.has(source))return source;
  if(source?.effects){
    const fx=source.effects,ev=source.event;
    if(fx.hurt>0)return 'injury';
    if(fx.healHurt>0)return 'healing';
    if(color==='b')return 'adverse';
    if(ev?.group==='encounter'||ev?.group==='rescue')return 'encounter';
    if(fx.herb>0)return 'herb';
    if(fx.stone>0)return 'treasure';
    const kind=JOURNAL_GROUPS[ev?.group]||JOURNAL_CATEGORIES[ev?.category];
    if(kind)return kind;
  }
  return JOURNAL_TEXT_RULES.find(([,pattern])=>pattern.test(text))?.[0]||(color==='b'?'adverse':'ordinary');
}
const IMG={
  itemDetox:'img/jade/detox.webp',
  'dn-path-sword':'img/v280/kiem-tu.webp',
  'dn-path-body':'img/v280/the-tu.webp',
  'dn-path-magic':'img/v280/phap-tu.webp',
  'dn-path-pill':'img/v280/dan-tu.webp',
  'dn-tech-sword':'img/v280/tech-sword.jpg',
  'dn-tech-body':'img/v280/tech-body.jpg',
  'dn-tech-magic':'img/v280/tech-magic.jpg',
  'dn-tech-pill':'img/v280/tech-pill.jpg',
  'dn-artifact-sword':'img/v280/artifact-sword.jpg',
  'dn-artifact-body':'img/v280/artifact-body.jpg',
  'dn-artifact-magic':'img/v280/artifact-magic.jpg',
  'dn-artifact-pill':'img/v280/artifact-pill.jpg',
  itemEssence:'img/jade/essence.webp',
  itemBreak:"img/jade/break.jpg",
  mentor:'img/chi-diem.jpg',
  itemStone:'img/jade/stone.jpg',
  itemHerb:'img/jade/herb.jpg',
  itemPill:'img/jade/qi.jpg',
  itemHeal:'img/jade/heal.jpg',
  mysterySeed:'img/mysterySeed.png',
  violetFlower:'img/violetFlower.png',
  scrollFragment:'img/scrollFragment.png',
  herb:'img/linh-thao.jpg',               // linh thảo cực phẩm / biến dị
  ltTruong:'img/linh-thao-truong-thanh.jpg', // thu hoạch linh thảo thường
  ok:'img/dan-thanh-cong.jpg',            // đan cực phẩm / dị tượng
  ldOk:'img/luyen-dan-thanh-cong.jpg',    // luyện đan thành công
  fail:'img/alchemy-embers.webp',          // lửa tắt, đan không thành
  ldFail:'img/luyen-dan-that-bai.jpg',    // lò đan nổ
  dpOk:'img/dot-pha-thanh-cong.jpg',      // đột phá thành công
  dpFail:'img/dot-pha-that-bai.jpg',      // đột phá thất bại
  daoSpring:'img/dao-co/spring.webp',
  daoCave:'img/dao-co/cave.webp',
  worldCoc:'img/world/coc-tu-linh.webp',
  worldSon:'img/world/son-mon.webp',
  worldVanHai:'img/world/world-hero.webp',
  worldQuanTinh:'img/world/dai-quan-tinh.jpg',
  daoTruc:'img/dao-co/truc-co.webp',
  daoKim:'img/dao-co/kim-dan.webp',
  daoAnh:'img/dao-co/nguyen-anh.webp',
  bicanh:'img/bi-canh.jpg',               // phát hiện bí cảnh (ảnh đầu sự kiện bí cảnh)
  bequan:'img/retreat-cave.webp',          // bế quan
  thamhiem:'img/tham-hiem-bi-canh.jpg',   // thám hiểm
  kyngo:'img/hidden-relic.webp'            // thu hoạch kỳ ngộ
};


// Display classification only. Scheduling weights and cooldowns belong to the event engine.
function encounterPresentation(event){
  const category=event.category||event.activity;
  const tier=event.presentation||(event.chain||category==='chain'||event.img==='bicanh'?'major':
    category==='comprehension'||category==='resonance'||event.img==='mentor'||event.maxPerLife===1?'significant':'standard');
  const icon=JOURNAL_GROUPS[event.group]||JOURNAL_CATEGORIES[category]||journalKind(null,null,event.title||event.t||'');
  const symbol='img/icons/journal/'+icon+'.svg';
  return {tier,symbol,src:IMG[event.img]||symbol};
}
