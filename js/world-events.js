// Location catalog loads after world-data. It shares the existing Event Engine and S.ee.
(function(global){
  'use strict';
  const EE=global.EventEngine;
  if(!EE)return;

  EE.register({
    id:'ee_world_coctu_spring_anomaly',
    title:'Linh tuyền dị biến',
    description:'Giữa Cốc Tụ Linh, dòng linh tuyền bất chợt xoáy ngược. Linh khí dâng lên từng đợt, vừa là cơ duyên vừa có thể xung kích kinh mạch.',
    img:'worldCoc',presentation:'significant',category:'explore',group:'spirit_vein',activity:'explore',
    world:{locationId:'location:coctu'},conditions:{realm:{min:0}},
    cooldown:{turns:6,months:36},weight:2,
    choices:[
      {id:'channel',label:'Dẫn khí vào kinh mạch',chance:0.65,
        success:{effects:{qiScale:8,log:'Ngươi theo dòng linh khí điều tức, tu vi tăng tiến.',logColor:'g'}},
        failure:{effects:{hurt:1,log:'Linh tuyền xoáy mạnh, kinh mạch bị xung kích và ngươi bị thương nhẹ.',logColor:'b'}}},
      {id:'observe',label:'Quan sát dòng nước rồi điều tức',
        effects:{qiScale:2,log:'Ngươi quan sát linh tuyền, lĩnh hội được một chút đạo vận.',logColor:'g'}},
      {id:'leave',label:'Rời khỏi tuyền nhãn',
        effects:{log:'Ngươi tránh xa dòng linh tuyền đang dị biến.'}}
    ]
  });

  EE.register({
    id:'ee_world_retreat_secret',title:'Bí cảnh sau năm tháng bế quan',
    description:'Tin tức ngươi nghe khi xuất quan dẫn tới một khe đá mới lộ ở Cốc Tụ Linh. Linh khí bên trong sẽ sớm tan đi.',
    img:'worldCoc',presentation:'significant',category:'explore',group:'ancient_site',activity:'explore',
    world:{locationId:'location:coctu'},
    conditions:(s,ee)=>ee.pending==='ee_world_retreat_secret'||global.WorldEngine.hasSeclusionOpportunity(s),
    cooldown:{turns:8,months:36},weight:4,maxPerLife:1,
    choices:[
      {id:'enter',label:'Vào bí cảnh tìm cơ duyên',chance:.6,
        success:{effects:{herb:2,qiScale:6,log:'Ngươi tìm được linh thảo và lĩnh hội một đoạn đạo vận trong bí cảnh.',logColor:'g'}},
        failure:{effects:{months:2,hurt:1,log:'Lối đá sụp xuống; ngươi thoát ra nhưng bị thương nhẹ.',logColor:'b'}}},
      {id:'observe',label:'Chỉ quan sát lối vào',effects:{qiScale:2,log:'Ngươi quan sát linh khí bên ngoài rồi rời đi.',logColor:'g'}},
      {id:'leave',label:'Bỏ qua bí cảnh',effects:{log:'Ngươi giữ an toàn và để cơ duyên trôi qua.'}}
    ]
  });

  EE.register({
    id:'ee_world_sonmon_fellow_cultivator',
    title:'Gặp tu sĩ đồng đạo',
    description:'Trước Sơn Môn, một tu sĩ đồng đạo dừng chân trao đổi điều tâm đắc trên đường tu hành.',
    img:'worldSon',presentation:'significant',category:'explore',group:'encounter',activity:'explore',
    world:{locationId:'location:sonmon'},conditions:{realm:{min:0}},
    cooldown:{turns:5,months:30},weight:2,
    choices:[
      {id:'discuss',label:'Cùng luận đạo',chance:0.6,
        success:{effects:{qiScale:6,log:'Cuộc luận đạo giúp ngươi thông suốt một đoạn tâm pháp.',logColor:'g'}},
        failure:{effects:{months:1,log:'Hai người bàn luận hồi lâu nhưng chưa tìm được lời giải.',logColor:'y'}}},
      {id:'ask',label:'Hỏi thăm đạo lộ',
        effects:{log:'Đạo hữu kể về những lối đi quanh Sơn Môn, rồi hai người chắp tay từ biệt.'}},
      {id:'leave',label:'Chào rồi tiếp tục hành trình',
        effects:{log:'Ngươi chào vị đạo hữu và tiếp tục hành trình.'}}
    ]
  });

  EE.register({
    id:'ee_world_loi_rung_hidden_path',
    title:'Lối mòn sau màn sương',
    description:'Một lối nhỏ hiện ra cạnh suối. Dấu chân cũ dẫn vào rừng sâu, nơi linh khí đọng dưới rễ cây.',
    img:'worldCoc',presentation:'significant',category:'explore',group:'spirit_vein',activity:'explore',
    world:{locationId:'location:loirung'},conditions:{realm:{min:0}},
    cooldown:{turns:5,months:30},weight:2,
    choices:[
      {id:'follow',label:'Theo dấu chân vào rừng',chance:0.65,
        success:{effects:{herb:2,qiScale:3,log:'Ngươi tìm được hai gốc linh thảo cạnh một linh mạch nhỏ.',logColor:'g'}},
        failure:{effects:{hurt:1,log:'Đường mòn sạt lở khiến ngươi bị thương nhẹ.',logColor:'b'}}},
      {id:'observe',label:'Quan sát linh khí bên suối',
        effects:{qiScale:2,log:'Ngươi điều tức bên suối và hiểu thêm dòng linh khí trong rừng.',logColor:'g'}},
      {id:'leave',label:'Ghi nhớ lối đi rồi quay lại',
        effects:{log:'Ngươi đánh dấu lối mòn để lần sau trở lại.'}}
    ]
  });

  EE.register({
    id:'ee_world_loi_rung_wayfarer',
    title:'Người hái thuốc qua rừng',
    description:'Một người hái thuốc mang túi đá linh thạch dừng chân hỏi ngươi có thảo chung để đổi hay không.',
    img:'worldSon',presentation:'significant',category:'explore',group:'trade',activity:'explore',
    world:{locationId:'location:loirung'},conditions:{realm:{min:0}},
    cooldown:{turns:5,months:30},weight:2,
    choices:[
      {id:'exchange',label:'Đổi 2 linh thảo lấy 1 linh thạch',conditions:{items:{herb:2}},
        effects:{herb:-2,stone:1,log:'Ngươi đổi dược liệu lấy một linh thạch.',logColor:'g'}},
      {id:'ask',label:'Hỏi thăm đường rừng',
        effects:{qiScale:2,log:'Lữ khách kể về những đường linh khí ẩn dưới tán rừng.',logColor:'g'}},
      {id:'leave',label:'Chào rồi đi tiếp',effects:{log:'Hai người chắp tay từ biệt.'}}
    ]
  });

  EE.register({
    id:'ee_world_coctu_echo',title:'Tiếng vọng trong cốc',
    description:'Linh âm dội qua vách đá, mang theo nhịp vận công của người xưa.',
    img:'worldCoc',presentation:'significant',category:'explore',group:'spirit_vein',activity:'explore',
    world:{locationId:'location:coctu'},conditions:{realm:{min:0}},cooldown:{turns:5,months:24},maxPerLife:3,
    choices:[
      {id:'listen',label:'Nghe và điều tức',effects:{qiScale:3,log:'Ngươi ghi nhớ nhịp thở trong tiếng vọng, tu vi tăng nhẹ.',logColor:'g'}},
      {id:'approach',label:'Tiến sát vách đá',chance:.7,
        success:{effects:{qiScale:5,log:'Một đường linh khí trong vách giúp ngươi khai thông khí tức.',logColor:'g'}},
        failure:{effects:{hurt:1,log:'Linh âm xung kích khiến ngươi bị thương nhẹ.',logColor:'b'}}},
      {id:'leave',label:'Rời khỏi cốc',effects:{log:'Ngươi để tiếng vọng tan dần trong mây.'}}
    ]
  });
  EE.register({
    id:'ee_world_sonmon_ledger',title:'Bia ký dưới sơn môn',
    description:'Một tấm bia mòn ghi lại lời dạy về đường tu hành và dấu tích của môn phái cũ.',
    img:'worldSon',presentation:'significant',category:'explore',group:'ancient_site',activity:'explore',
    world:{locationId:'location:sonmon'},conditions:{realm:{min:0}},cooldown:{turns:6,months:36},maxPerLife:2,
    choices:[
      {id:'study',label:'Đọc từng dòng bia',effects:{qiScale:4,log:'Ngươi hiểu thêm một đoạn tâm pháp khắc trên bia.',logColor:'g'}},
      {id:'copy',label:'Chép lại dấu khắc',effects:{months:1,qiScale:5,log:'Ngươi dành thêm một tháng ghi chép, lĩnh hội được chút đạo vận.',logColor:'g'}},
      {id:'leave',label:'Tiếp tục lên núi',effects:{log:'Ngươi ghi nhớ vị trí tấm bia rồi đi tiếp.'}}
    ]
  });
  EE.register({
    id:'ee_world_loi_rung_beast',title:'Bóng thú bên lối mòn',
    description:'Một yêu thú nhỏ rình dưới tán cây, chặn đường đến bụi linh thảo.',
    img:'worldCoc',presentation:'significant',category:'explore',group:'wilderness_hazard',activity:'explore',
    world:{locationId:'location:loirung'},conditions:{realm:{min:0}},cooldown:{turns:5,months:30},maxPerLife:3,
    choices:[
      {id:'circle',label:'Đi vòng và hái thuốc',chance:.65,
        success:{effects:{herb:1,log:'Ngươi vòng qua yêu thú và hái được một gốc linh thảo.',logColor:'g'}},
        failure:{effects:{hurt:1,log:'Yêu thú phát hiện và cào ngươi bị thương nhẹ.',logColor:'b'}}},
      {id:'wait',label:'Chờ nó bỏ đi',effects:{months:1,log:'Ngươi chờ yêu thú rời lối mòn rồi đi tiếp.',logColor:'y'}},
      {id:'leave',label:'Quay lại đường an toàn',effects:{log:'Ngươi tránh con thú và giữ sức cho chuyến sau.'}}
    ]
  });
  EE.register({
    id:'ee_world_vanhai_mist',title:'Sương xoáy cổ đạo',
    description:'Một xoáy sương chặn bậc đá trên Vân Hải Cổ Đạo; bên trong có luồng linh khí tinh thuần.',
    img:'worldSon',presentation:'significant',category:'explore',group:'wilderness_hazard',activity:'explore',
    world:{locationId:'location:vanhai'},conditions:{realm:{min:1}},cooldown:{turns:6,months:36},maxPerLife:3,
    choices:[
      {id:'channel',label:'Dẫn khí qua sương',chance:.6,
        success:{effects:{qiScale:7,log:'Ngươi dẫn được linh khí tinh thuần qua kinh mạch.',logColor:'g'}},
        failure:{effects:{hurt:1,log:'Gió xoáy làm kinh mạch chấn động, ngươi bị thương nhẹ.',logColor:'b'}}},
      {id:'wait',label:'Đợi sương tan',effects:{months:1,log:'Ngươi kiên nhẫn chờ con đường hiện rõ.',logColor:'y'}},
      {id:'leave',label:'Lùi về bậc đá',effects:{log:'Ngươi lùi lại trước khi sương dày thêm.'}}
    ]
  });
  EE.register({
    id:'ee_world_vanhai_relic',title:'Vết khắc trên vách mây',
    description:'Dưới lớp rêu có một vết khắc chỉ cách giữ hơi thở giữa gió núi.',
    img:'worldVanHai',presentation:'significant',category:'explore',group:'ancient_site',activity:'explore',
    world:{locationId:'location:vanhai'},conditions:{realm:{min:1}},cooldown:{turns:6,months:36},maxPerLife:2,
    choices:[
      {id:'study',label:'Tham ngộ vết khắc',effects:{qiScale:5,log:'Ngươi lĩnh hội một phần tâm pháp cổ.',logColor:'g'}},
      {id:'search',label:'Tìm dược liệu quanh vách',effects:{herb:1,log:'Ngươi tìm thấy một gốc linh thảo bám vách.',logColor:'g'}},
      {id:'leave',label:'Ghi nhớ rồi rời đi',effects:{log:'Ngươi ghi nhớ hình khắc trước khi rời cổ đạo.'}}
    ]
  });
  EE.register({
    id:'ee_world_quantinh_stars',title:'Tinh văn chuyển động',
    description:'Các vết khắc trên Đài Quan Tinh sáng lên theo nhịp sao đêm.',
    img:'worldQuanTinh',presentation:'significant',category:'explore',group:'comprehension',activity:'explore',
    world:{locationId:'location:quantinh'},conditions:{realm:{min:2}},cooldown:{turns:7,months:42},maxPerLife:2,
    choices:[
      {id:'read',label:'Tĩnh tâm đọc tinh văn',effects:{qiScale:6,log:'Một đoạn đạo vận sáng tỏ trong tâm trí ngươi.',logColor:'g'}},
      {id:'follow',label:'Theo ánh sao vào trận',chance:.55,
        success:{effects:{qiScale:9,log:'Tinh quang giúp tu vi của ngươi tinh tiến.',logColor:'g'}},
        failure:{effects:{hurt:1,log:'Ánh sao rối loạn làm ngươi bị thương nhẹ.',logColor:'b'}}},
      {id:'leave',label:'Đợi đêm khác',effects:{log:'Ngươi rời đài trước khi tinh văn đổi hướng.'}}
    ]
  });
  EE.register({
    id:'ee_world_quantinh_guardian',title:'Tàn trận hộ đài',
    description:'Một vòng trận cũ rung lên khi ngươi chạm vào phiến đá dưới chân đài.',
    img:'worldQuanTinh',presentation:'significant',category:'explore',group:'ancient_site',activity:'explore',
    world:{locationId:'location:quantinh'},conditions:{realm:{min:2}},cooldown:{turns:8,months:48},maxPerLife:2,
    choices:[
      {id:'inspect',label:'Giải từng vòng trận',chance:.6,
        success:{effects:{qiScale:7,log:'Ngươi hiểu một phần kết cấu cổ trận.',logColor:'g'}},
        failure:{effects:{hurt:1,log:'Trận lực dội ngược khiến ngươi bị thương nhẹ.',logColor:'b'}}},
      {id:'observe',label:'Quan sát từ ngoài',effects:{qiScale:3,log:'Ngươi quan sát trận văn và rút ra một chút lĩnh ngộ.',logColor:'g'}},
      {id:'leave',label:'Không chạm thêm',effects:{log:'Ngươi tránh xa tàn trận đang thức dậy.'}}
    ]
  });

  // Existing IDs keep their original definitions, choices, rewards and no-context weights.
  for(const [id,locationId] of [
    ['ee_explore_spirit_vein','location:coctu'],
    ['ee_seed_found','location:coctu'],
    ['ee_cult_master_advice','location:sonmon'],
    ['ee_explore_opportunity','location:sonmon'],
    ['ee_explore_merchant','location:sonmon'],
    ['ee_explore_ruins','location:sonmon']
  ])EE.setWorldAffinity(id,locationId);

})(typeof window!=='undefined'?window:globalThis);
