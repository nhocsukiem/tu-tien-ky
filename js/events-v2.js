// ===== SAMPLE EVENTS FOR EVENT ENGINE (PHASE 1) =====
// Registered into EventEngine when loaded; only active when EventEngine.isEnabled() is true.
(function(global){
  'use strict';
  const EE=global.EventEngine;
  if(!EE)return;

  // 1. Cultivation comprehension (trade-off between time, spirit stones, and cultivation progress)
  EE.register({
    id:'ee_dao_scroll',
    category:'cultivation',
    title:'Ngươi nhặt được một mảnh tàn quyển đạo kinh khắc trên trúc giản cũ, nét chữ mờ nhạt nhưng hàm chứa đạo vận.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:24},
    weight:2,
    choices:[
      {
        id:'study_slow',
        label:'Tĩnh tâm nghiền ngẫm (mất 6 tháng)',
        effects:{months:6,qiScale:8,log:'Ngươi dành nửa năm nghiền ngẫm tàn quyển, tâm đắc không nhỏ.',logColor:'y'}
      },
      {
        id:'burn_stone',
        label:'Dùng 2 linh thạch kích hoạt trận văn trên giản (80% thành công)',
        conditions:{items:{stone:2}},
        chance:0.8,
        success:{effects:{stone:-2,qiScale:16,mult:0.05,noBonus:true,log:'Trận văn bừng sáng, ngươi lĩnh ngộ được một tia đạo vận (+5% tốc độ tu luyện).',logColor:'y'}},
        failure:{effects:{stone:-2,months:3,log:'Linh lực trong giản đã cạn, trận văn vỡ vụn sau 3 tháng.',logColor:'b'}}
      },
      {
        id:'ignore',
        label:'Cất vào túi, không phân tâm',
        effects:{log:'Ngươi thu trúc giản lại, tiếp tục giữ vững đạo tâm.'}
      }
    ]
  });

  // 2. Alchemy / resource trade-off (residual spirit flame)
  EE.register({
    id:'ee_spirit_flame',
    category:'alchemy',
    title:'Trong khe đá cạnh động phủ xuất hiện một tia Địa Hỏa tàn dư, nhiệt lực ôn hòa khác thường.',
    conditions:{and:[{realm:{min:1}},{items:{herb:2}}]},
    cooldown:{turns:5,months:36},
    weight:2,
    choices:[
      {
        id:'refine_pill',
        label:'Mượn Địa Hỏa luyện 2 gốc linh thảo (70% thành đan)',
        conditions:{items:{herb:2}},
        chance:0.7,
        success:{effects:{herb:-2,pill:1,alch:1,log:'Địa Hỏa thuần khiết giúp ngươi luyện thành 1 viên Tụ Linh Đan (+1 kinh nghiệm luyện đan).',logColor:'g'}},
        failure:{effects:{herb:-2,hurt:1,log:'Địa Hỏa bất chợt dao động, lò cháy xém và ngươi bị thương nhẹ.',logColor:'b'}}
      },
      {
        id:'gather_ember',
        label:'Thu lấy tinh hỏa kết tinh (nhận 2 linh thạch)',
        effects:{stone:2,noBonus:true,log:'Ngươi ngưng tụ tàn hỏa thành 2 khối hỏa linh thạch.',logColor:'g'}
      },
      {
        id:'leave_flame',
        label:'Giữ nguyên mạch hỏa, không quấy nhiễu',
        effects:{qiScale:3,log:'Ngươi ngồi bên hỏa mạch điều tức một lúc, tu vi tăng nhẹ.'}
      }
    ]
  });

  // 3. Multi-step branching chain: Underground Spirit Vein (linh_tuyen)
  EE.register({
    id:'ee_linh_tuyen_1',
    category:'chain',
    title:'Khi đào sâu dưới nền động phủ, ngươi phát hiện một mạch nước linh khí âm ỉ chảy ngầm.',
    conditions:{and:[{realm:{min:1}},{chain:{id:'linh_tuyen',started:false}}]},
    cooldown:{turns:3},
    weight:3,
    chain:{id:'linh_tuyen',step:1,isStart:true},
    choices:[
      {
        id:'unblock_vein',
        label:'Dùng 2 linh thạch khai thông mạch nước',
        conditions:{items:{stone:2}},
        effects:{stone:-2,months:3,noBonus:true,log:'Mạch nước ngầm dần thông suốt, linh khí trong động phủ trở nên đậm đặc hơn.',logColor:'y'},
        unlock:'ee_linh_tuyen_2a',
        chain:{id:'linh_tuyen',step:1,branch:'unblock'}
      },
      {
        id:'water_herbs',
        label:'Dẫn nước linh tưới 1 gốc linh thảo thử nghiệm',
        conditions:{items:{herb:1}},
        effects:{herb:-1,months:2,log:'Linh thảo hấp thụ nước linh, tỏa ra ánh lục dịu mắt.',logColor:'g'},
        unlock:'ee_linh_tuyen_2b',
        chain:{id:'linh_tuyen',step:1,branch:'nurture'}
      },
      {
        id:'seal_vein',
        label:'Lấy đá phong ấn lại, giữ an toàn cho động phủ',
        effects:{qiScale:4,log:'Ngươi phong ấn khe nước, tránh rước họa về sau.'},
        chain:{id:'linh_tuyen',step:1,branch:'sealed',end:true}
      }
    ]
  });

  EE.register({
    id:'ee_linh_tuyen_2a',
    category:'chain',
    title:'Mạch nước ngầm sau khi khai thông phun trào linh khí cuồn cuộn, nhưng áp lực trong lòng đất bắt đầu tăng mạnh.',
    conditions:{chain:{id:'linh_tuyen',step:1,branch:'unblock',completed:false}},
    chain:{id:'linh_tuyen',step:2},
    choices:[
      {
        id:'absorb_surge',
        label:'Ngồi ngay giữa tuyền nhãn hấp thụ linh khí (65% thuận lợi)',
        chance:0.65,
        success:{effects:{qiScale:22,life:5,log:'Linh tuyền tẩy rửa kinh mạch, tu vi đại tiến và thọ nguyên tăng 5 năm!',logColor:'y'},unlock:'ee_linh_tuyen_3'},
        failure:{effects:{hurt:1,months:6,log:'Thủy áp quá mạnh khiến kinh mạch bị xung kích, ngươi bị thương nhẹ.',logColor:'b'},unlock:'ee_linh_tuyen_3'}
      },
      {
        id:'condense_stones',
        label:'Dẫn dòng nước kết tinh thành linh thạch',
        effects:{stone:4,noBonus:true,log:'Ngươi thu được 4 khối linh thạch từ tinh hoa linh tuyền.',logColor:'g'},
        unlock:'ee_linh_tuyen_3'
      }
    ]
  });

  EE.register({
    id:'ee_linh_tuyen_2b',
    category:'chain',
    title:'Gốc linh thảo được tưới nước ngầm bỗng sinh ra nhánh non phát sáng, hương thơm lan khắp động phủ.',
    conditions:{chain:{id:'linh_tuyen',step:1,branch:'nurture',completed:false}},
    chain:{id:'linh_tuyen',step:2},
    choices:[
      {
        id:'harvest_mutated',
        label:'Thu hoạch ngay 3 gốc linh thảo thượng phẩm',
        effects:{herb:3,herbQuality:2,log:'Ngươi thu hoạch được 3 gốc linh thảo thượng phẩm tươi tốt.',logColor:'g'},
        unlock:'ee_linh_tuyen_3'
      },
      {
        id:'brew_tonic',
        label:'Nấu lá thảo cùng nước suối để dưỡng thương và tăng thọ',
        effects:{healHurt:1,life:4,log:'Dược thủy ôn hòa giúp thương thế thuyên giảm và thọ nguyên tăng 4 năm.',logColor:'y'},
        unlock:'ee_linh_tuyen_3'
      }
    ]
  });

  EE.register({
    id:'ee_linh_tuyen_3',
    category:'chain',
    title:'Dư ba của mạch linh tuyền dần lắng xuống, để lại dấu ấn lâu dài trong động phủ của ngươi.',
    conditions:{and:[{chain:{id:'linh_tuyen',step:2,completed:false}},{history:{seen:['ee_linh_tuyen_1']}}]},
    chain:{id:'linh_tuyen',step:3,isEnd:true},
    choices:[
      {
        id:'engrave_unblock',
        label:'Khắc trận dẫn khí trên tuyền nhãn (nhớ lại công sức khai thông)',
        conditions:{choices:{picked:['ee_linh_tuyen_1.unblock_vein']}},
        effects:{qiScale:12,stone:2,noBonus:true,log:'Trận dẫn khí hoàn thành, linh tuyền trở thành phúc địa tu luyện ổn định.',logColor:'y'}
      },
      {
        id:'plant_garden',
        label:'Dựng vườn dược nhỏ bên dòng suối (tiếp nối việc chăm thảo)',
        conditions:{choices:{picked:['ee_linh_tuyen_1.water_herbs']}},
        effects:{herb:2,herbQuality:2,heal:1,log:'Vườn dược nhỏ thành hình, ngươi thu thêm 2 linh thảo thượng phẩm và 1 Hồi Thương Đan.',logColor:'g'}
      },
      {
        id:'meditate_close',
        label:'Thu liễm khí tức, khép lại mạch tuyền',
        effects:{qiScale:6,log:'Mạch nước trở lại yên tĩnh, tâm cảnh ngươi thêm phần trầm ổn.'}
      }
    ]
  });

  // 4. Trait / Realm OR-condition event with cooldown
  EE.register({
    id:'ee_sky_resonance',
    category:'resonance',
    title:'Đêm thanh vắng, tinh tú trên trời bỗng cộng hưởng với linh căn của ngươi, rọi xuống một luồng tinh quang.',
    conditions:{
      and:[
        {remainingLife:{min:15}},
        {or:[{root:{includes:'Thiên linh căn'}},{root:{includes:'Biến dị'}},{realm:{min:2}}]}
      ]
    },
    cooldown:{turns:6,months:48},
    weight:1,
    choices:[
      {
        id:'bathe_starlight',
        label:'Đón tinh quang tẩy tủy (tốt cho người không bị trọng thương)',
        conditions:{status:{hurtMax:1}},
        effects:{qiScale:15,life:3,log:'Tinh quang nhập thể, tu vi tăng tiến và thọ nguyên tăng 3 năm.',logColor:'y'}
      },
      {
        id:'soothe_meridians',
        label:'Dùng tinh quang ôn dưỡng thương thế',
        conditions:{status:{hurtMin:1}},
        effects:{healHurt:1,log:'Tinh quang dịu nhẹ giúp thương thế của ngươi giảm một bậc.',logColor:'g'}
      },
      {
        id:'observe_stars',
        label:'Chỉ lặng lẽ quan sát tinh tượng',
        effects:{qiScale:4,log:'Ngươi ghi nhớ quỹ đạo tinh tú, tâm thần khoan khoái.'}
      }
    ]
  });

  // 5. Luyện Khí layer-gated event (tầng 5 trở lên)
  EE.register({
    id:'ee_lk_foundation',
    category:'cultivation',
    title:'Linh khí trong đan điền đã bắt đầu ngưng tụ thành xoáy nhỏ, thích hợp để củng cố căn cơ Luyện Khí.',
    conditions:{cultivation:{realm:0,layer:{min:5,max:13}}},
    cooldown:{turns:5,months:24},
    weight:1,
    choices:[
      {
        id:'compress_qi',
        label:'Nén linh khí củng cố kinh mạch (mất 2 tháng)',
        effects:{months:2,qiScale:6,log:'Kinh mạch thêm vững chắc, linh khí vận chuyển thông suốt.',logColor:'g'}
      },
      {
        id:'skip_compress',
        label:'Giữ nhịp tu luyện bình thường',
        effects:{log:'Ngươi tiếp tục tu luyện theo nhịp cũ.'}
      }
    ]
  });

  // 6. Kim Đan alias + Trúc Cơ/Kim Đan stage + aptitude beyondLimit event
  EE.register({
    id:'ee_dan_dao_reflection',
    category:'comprehension',
    title:'Đạo tâm soi chiếu năm tháng tu hành, ngươi cảm nhận rõ dấu ấn của căn cơ và thời gian trên con đường đại đạo.',
    conditions:{
      or:[
        {cultivation:{min:{realm:'Kim Đan',stage:'mid'}}},
        {agePace:{beyondLimit:true}}
      ]
    },
    cooldown:{turns:6,months:60},
    weight:1,
    choices:[
      {
        id:'reflect_beyond',
        label:'Nhớ lại cơ duyên nghịch thiên cải mệnh (chỉ dành cho Phế vật vượt giới hạn)',
        conditions:{and:[{aptitude:'poor'},{agePace:{beyondLimit:true}}]},
        effects:{qiScale:10,log:'Dù mang tạp linh căn, ngươi vẫn bước qua giới hạn thường nhân, đạo tâm càng thêm kiên định.',logColor:'y'}
      },
      {
        id:'temper_core',
        label:'Ôn dưỡng Kim Đan (từ Kim Đan trung kỳ trở lên)',
        conditions:{cultivation:{min:{realm:'Kim Đan',stage:'mid'}}},
        effects:{qiScale:8,stone:2,noBonus:true,log:'Đan nguyên tròn đầy, linh khí xung quanh tự động tụ về.',logColor:'y'}
      },
      {
        id:'keep_humble',
        label:'Thu tâm dưỡng thần, không chấp vào danh tướng',
        effects:{qiScale:3,log:'Tâm cảnh bình hòa, đạo lộ thêm phần vững vàng.'}
      }
    ]
  });
})(typeof window!=='undefined'?window:globalThis);
