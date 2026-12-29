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
    activity:'general',
    group:'insight',
    title:'Tàn quyển đạo kinh',
    description:'Ngươi nhặt được một mảnh tàn quyển đạo kinh khắc trên trúc giản cũ, nét chữ mờ nhạt nhưng hàm chứa đạo vận.',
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
        success:{effects:{stone:-2,qiScale:16,mult:0.05,noBonus:true,log:'Trận văn bừng sáng, ngươi lĩnh ngộ được một tia đạo vận (hệ số tu luyện kiếp này +0,05).',logColor:'y'}},
        failure:{effects:{stone:-2,months:3,log:'Linh lực trong giản đã cạn, trận văn vỡ vụn sau 3 tháng.',logColor:'b'}}
      },
      {
        id:'ignore',
        label:'Gác trúc giản sang một bên',
        effects:{log:'Ngươi gác trúc giản sang một bên để tiếp tục tu luyện.'}
      }
    ]
  });

  // 2. Alchemy / resource trade-off (residual spirit flame)
  EE.register({
    id:'ee_spirit_flame',
    category:'alchemy',
    group:'fire_control',
    title:'Địa Hỏa trong khe đá',
    description:'Trong khe đá cạnh động phủ xuất hiện một tia Địa Hỏa tàn dư, nhiệt lực ôn hòa khác thường.',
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
    activity:'explore',
    group:'spirit_vein',
    title:'Phát hiện mạch linh tuyền',
    description:'Trong chuyến ngoại du, ngươi phát hiện một mạch nước linh khí chảy ngầm dưới nền động phủ cũ.',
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
    activity:'cultivation',
    group:'spirit_vein',
    title:'Linh tuyền phun trào',
    description:'Mạch nước ngầm sau khi khai thông phun trào linh khí cuồn cuộn, nhưng áp lực trong lòng đất bắt đầu tăng mạnh.',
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
    img:'herb',
    category:'chain',
    activity:'plant',
    group:'plant_variation',
    title:'Mầm non linh thảo',
    description:'Gốc linh thảo được tưới nước ngầm bỗng sinh ra nhánh non phát sáng, hương thơm lan khắp động phủ.',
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
    group:'spirit_vein',
    title:'Dư ba linh tuyền',
    description:'Dư ba của mạch linh tuyền dần lắng xuống, để lại dấu ấn lâu dài trong động phủ của ngươi.',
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
    group:'omen',
    title:'Tinh tú cộng hưởng',
    description:'Đêm thanh vắng, tinh tú trên trời bỗng cộng hưởng với linh căn của ngươi, rọi xuống một luồng tinh quang.',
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
    group:'foundation',
    title:'Linh khí ngưng tụ',
    description:'Linh khí trong đan điền đã bắt đầu ngưng tụ thành xoáy nhỏ, thích hợp để củng cố căn cơ Luyện Khí.',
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
    img:'bequan',
    category:'comprehension',
    activity:'cultivation',
    group:'insight',
    title:'Đạo tâm soi chiếu',
    description:'Đạo tâm soi chiếu năm tháng tu hành, ngươi cảm nhận rõ dấu ấn của căn cơ và thời gian trên con đường đại đạo.',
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

  // ================================================================
  // PHASE 1 CONTENT EXPANSION – 5 HOẠT ĐỘNG (Tu luyện / Bế quan / Thám hiểm / Thúc linh thảo / Luyện đan)
  // ================================================================

  // ---------------- A. TU LUYỂN (10 sự kiện) ----------------

  // A1. Linh khí hội tụ
  EE.register({
    id:'ee_cult_qi_gathering',
    category:'cultivation',
    group:'qi_flow',
    title:'Linh khí hội tụ',
    description:'Trong lúc vận chuyển công pháp, ngươi phát hiện linh khí xung quanh đột nhiên trở nên tinh thuần. Đây là cơ hội tốt để củng cố căn cơ.',
    conditions:{realm:{min:0}},
    cooldown:{turns:3,months:12},
    weight:3,
    choices:[
      {
        id:'absorb',
        label:'Vận công hấp thụ (nhận một lượng tu vi nhỏ)',
        effects:{qiScale:6,log:'Ngươi vận công hấp thụ linh khí tinh thuần, tu vi tăng nhẹ.',logColor:'g'}
      },
      {
        id:'stabilize',
        label:'Tập trung điều tức (tăng độ ổn định căn cơ)',
        effects:{qiScale:3,log:'Ngươi tập trung điều tức, kinh mạch trở nên ổn định hơn.',logColor:'g'}
      },
      {
        id:'observe',
        label:'Quan sát dòng linh khí (có cơ hội nhận cảm ngộ)',
        chance:0.35,
        success:{effects:{qiScale:10,log:'Ngươi quan sát được vận hành của dòng linh khí, nhận được một mảnh cảm ngộ.',logColor:'y'}},
        failure:{effects:{log:'Ngươi quan sát lâu nhưng chẳng thu được gì đặc biệt.'}}
      }
    ]
  });

  // A2. Tâm thần bất định
  EE.register({
    id:'ee_cult_mind_unstable',
    category:'cultivation',
    group:'inner_conflict',
    title:'Tâm thần bất định',
    description:'Tu luyện hôm nay không hiệu quả, ngươi cảm thấy tâm trạng lo lắng. Có thể nghỉ ngơi hoặc tiếp tục khổ tu.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:18},
    weight:3,
    choices:[
      {
        id:'rest',
        label:'Nghỉ ngơi một hồi, điều chỉnh tâm trạng',
        effects:{months:2,log:'Ngươi nghỉ ngơi, tâm thần dần bình phục.'}
      },
      {
        id:'continue',
        label:'Tiếp tục tu luyện bất chấp tâm trạng',
        chance:0.5,
        success:{effects:{qiScale:4,log:'Dù tâm thần bất định, ngươi vẫn cố gắng tu luyện và thu được một ít.'}},
        failure:{effects:{months:3,timedStatus:'restless_mind',log:'Tâm trạng quá loạn, ba tháng trôi qua vô ích. Trong sáu tháng tới, tu luyện thường nhận ít hơn 10% tu vi.'}}
      }
    ]
  });

  // A3. Nghe tiếng Đạo âm
  EE.register({
    id:'ee_cult_dao_sound',
    category:'cultivation',
    group:'insight',
    title:'Nghe tiếng Đạo âm',
    description:'Trong thiên nhiên tĩnh mịch, ngươi dường như nghe thấy một cơn gió mang theo tiếng Đạo âm mờ ẩn.',
    conditions:{remainingLife:{min:10}},
    cooldown:{turns:5,months:24},
    weight:2,
    choices:[
      {
        id:'listen',
        label:'Lắng chăm chú tiếng Đạo âm',
        chance:0.4,
        success:{effects:{mult:0.02,qiScale:5,log:'Tiếng Đạo âm vang lên trong đầu, ngươi lĩnh ngộ được một tia diệu ý (hệ số tu luyện kiếp này +0,02).',logColor:'y'}},
        failure:{effects:{qiScale:2,log:'Ngươi lắng nghe lâu mà chỉ nghe thấy gió qua cành cây.'}}
      },
      {
        id:'ignore',
        label:'Bỏ qua, tiếp tục tu luyện theo nhịp cũ',
        effects:{log:'Ngươi không để ý đến tiếng âm lạ, tiếp tục tu luyện như bình thường.'}
      }
    ]
  });

  // A4. Linh khí xung đột
  EE.register({
    id:'ee_cult_qi_surge',
    category:'cultivation',
    group:'qi_flow',
    title:'Linh khí xung đột',
    description:'Dòng linh khí xung quanh đột nhiên bạo động, có thể hấp thụ nhanh nhưng cũng nguy hiểm.',
    conditions:{realm:{min:1}},
    cooldown:{turns:4,months:18},
    weight:2,
    choices:[
      {
        id:'regulate',
        label:'Điều tốc, hấp thụ chậm nhưng ổn định',
        effects:{months:1,qiScale:4,log:'Ngươi điều hòa nhịp thở theo linh khí, tu vi tăng ổn định.',logColor:'g'}
      },
      {
        id:'force',
        label:'Cưỡng ép hấp thụ (có rủi ro)',
        chance:0.6,
        success:{effects:{qiScale:18,log:'Ngươi cưỡng ép hấp thụ dòng linh khí bạo động, tu vi đại tiến!',logColor:'y'}},
        failure:{effects:{hurt:1,months:2,log:'Linh khí quá bạo liệt, kinh mạch bị xung kích, ngươi bị thương nhẹ.',logColor:'b'}}
      }
    ]
  });

  // A5. Tâm ma quấy nhiễu
  EE.register({
    id:'ee_cult_demon_interference',
    category:'cultivation',
    group:'inner_conflict',
    title:'Tâm ma quấy nhiễu',
    description:'Trong lúc tu luyện, ngươi đột nhiên nhìn thấy những hình ảnh quái dị, tâm cảnh bị dao động.',
    conditions:(s,ee)=>ee.pending==='ee_cult_demon_interference'||ProgressiveCultivation.innerDemon(s),
    cooldown:{turns:5,months:24},
    weight:2,
    choices:[
      {
        id:'face',
        label:'Đối diện với tâm ma',
        chance:0.55,
        success:{effects:{qiScale:8,seclusionInstability:-15,removeTimedStatus:'restless_mind',log:'Ngươi đối mặt với nỗi sợ, tâm ma tan biến, đạo tâm vững vàng hơn.',logColor:'y'}},
        failure:{effects:{months:4,seclusionInstability:10,log:'Tâm ma quấy nhiễm quá mạnh, ngươi mất tập trung, hao phí nhiều thời gian.'}}
      },
      {
        id:'avoid',
        label:'Tránh né, không để tâm ma xâm nhập',
        effects:{months:2,log:'Ngươi tránh né, tâm ma dần tan nhưng việc tu luyện bị gián đoạn.'}}
    ]
  });

  // A6. Ngẫu nhiên khai thông kinh mạch
  EE.register({
    id:'ee_cult_meridian_open',
    category:'cultivation',
    group:'foundation',
    title:'Khai thông kinh mạch',
    description:'Một nút kinh mạch bị tắc bỗng nhiên mở ra, linh khí vận chuyển linh hoạt hơn.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:18},
    weight:2,
    choices:[
      {
        id:'follow',
        label:'Vận công theo kinh mạch vừa mở',
        effects:{months:1,qiScale:12,log:'Kinh mạch thông suốt, hiệu quả tu luyện tăng trong khoảng thời gian này.',logColor:'g'}
      },
      {
        id:'cautious',
        label:'Thận trọng điều tức, không nóng vội',
        effects:{qiScale:6,log:'Ngươi thận trọng điều tức, tránh được rủi ro khi kinh mạch vừa mở.'}
      }
    ]
  });

  // A7. Động phủ có dị tượng
  EE.register({
    id:'ee_cult_cave_anomaly',
    category:'cultivation',
    group:'omen',
    title:'Động phủ có dị tượng',
    description:'Trong động phủ tu luyện, linh khí xuất hiện những đường màu lạ, dị thường nhưng không nguy hiểm.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:20},
    weight:2,
    choices:[
      {
        id:'investigate',
        label:'Điều tra nguồn dị tượng',
        chance:0.5,
        success:{effects:{qiScale:10,stone:1,log:'Ngươi tìm thấy một tia linh khí ẩn sau dị tượng, thu hoạch không ít.',logColor:'y'}},
        failure:{effects:{months:2,log:'Ngươi điều tra lâu nhưng chẳng tìm ra nguồn gốc của dị tượng.'}}
      },
      {
        id:'skip',
        label:'Không quan tâm, tiếp tục tu luyện',
        effects:{log:'Ngươi không để ý đến dị tượng, tiếp tục tu luyện như bình thường.'}
      }
    ]
  });

  // A8. Được người khác chỉ điểm
  EE.register({
    id:'ee_cult_master_advice',
    img:'mentor',
    category:'cultivation',
    activity:'general',
    group:'encounter',
    title:'Được người khác chỉ điểm',
    description:'Từ bà bà nghe nhịp thổ nạp, nhận ra chỗ công pháp của ngươi chưa thông. Bà muốn một vò linh tửu đổi lấy lời chỉ điểm.',
    conditions:{items:{stone:1}},
    cooldown:{turns:5,months:30},
    weight:2,
    choices:[
      {
        id:'gift',
        label:'Mời uống rượu cầu chỉ điểm (tốn 1 linh thạch)',
        conditions:{items:{stone:1}},
        chance:0.6,
        success:{effects:{flags:{masterGuidance:true},stone:-1,mult:0.02,qiScale:6,log:'Từ bà bà chỉ cách điều tức qua đoạn kinh mạch bị nghẽn. Hệ số tu luyện của kiếp này tăng thêm 0,02.',logColor:'y'}},
        failure:{effects:{stone:-1,log:'Từ bà bà uống cạn chén, đọc vài câu khẩu quyết. Ngươi vẫn chưa hiểu được ý trong lời chỉ điểm.'}}
      },
      {
        id:'self_study',
        label:'Tự mình tìm hiểu, không tiêu hao',
        effects:{qiScale:3,log:'Ngươi tự mình ngộ ra được một ít, tu vi tăng nhẹ.'}
      }
    ]
  });

  // A9. Linh khí suy yếu
  EE.register({
    id:'ee_cult_qi_weak',
    category:'cultivation',
    group:'qi_flow',
    title:'Linh khí suy yếu',
    description:'Nơi ngươi đang tu luyện linh khí dần suy yếu, hiệu quả giảm rõ rệt.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:18},
    weight:3,
    choices:[
      {
        id:'move',
        label:'Đổi chỗ tu luyện khác',
        effects:{months:1,qiScale:4,log:'Ngươi chuyển đến nơi linh khí dày đặc hơn, tu vi ổn định lại.'}
      },
      {
        id:'stone_nourish',
        label:'Tiêu hao linh thạch bồi dưỡng (tốn 2 linh thạch)',
        conditions:{items:{stone:2}},
        effects:{stone:-2,qiScale:8,log:'Ngươi dùng linh thạch bồi dưỡng, hiệu quả tu luyện tăng lại.',logColor:'g'}
      },
      {
        id:'pause',
        label:'Ngừng tu luyện tạm thời',
        effects:{months:2,log:'Ngươi quyết định ngừng tu luyện một lúc, chờ linh khí khôi phục.'}
      }
    ]
  });

  // A10. Chợt có cảm ngộ
  EE.register({
    id:'ee_cult_sudden_insight',
    category:'cultivation',
    group:'insight',
    title:'Chợt có cảm ngộ',
    description:'Trong lúc đang ngồi thiền, ngươi đột nhiên ngộ ra một chân lý nhỏ về con đường tu hành.',
    conditions:{realm:{min:0}},
    cooldown:{turns:6,months:36},
    weight:2,
    choices:[
      {
        id:'record',
        label:'Ghi lại cảm ngộ ngay',
        effects:{qiScale:4,log:'Ngươi ghi lại cảm ngộ, dù không tăng nhiều tu vi nhưng tâm cảnh được thâm nhập.',logColor:'g'}
      },
      {
        id:'pass',
        label:'Không để ý, tiếp tục tu luyện',
        effects:{log:'Ngươi không để ý đến cảm ngộ đó, tiếp tục tu luyện theo nhịp cũ.'}
      }
    ]
  });

  // ---------------- B. BẾ QUAN (10 sự kiện) ----------------

  // B1. Bình cảnh xuất hiện
  EE.register({
    id:'ee_closed_plateau',
    category:'quan',
    group:'foundation',
    title:'Bình cảnh xuất hiện',
    description:'Trong lúc bế quan, ngươi cảm thấy tu vi không còn tăng như trước, dường như đi vào bình cảnh.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'continue',
        label:'Tiếp tục bế quan để vượt qua bình cảnh',
        chance:0.4,
        success:{effects:{qiScale:10,log:'Sau nỗ lực, ngươi phá vỡ bình cảnh, tu vi tăng rõ rệt!',logColor:'y'}},
        failure:{effects:{months:6,log:'Bình cảnh khó vượt, nhiều thời gian trôi qua nhưng chẳng có tiến bộ đáng kể.'}}
      },
      {
        id:'exit',
        label:'Xuất quan ngay, tìm cách khác',
        effects:{seclusionExit:true,log:'Ngươi quyết định xuất quan, không muốn lãng phí thời gian trong bình cảnh.'}}
    ]
  });

  // B2. Tâm cảnh bất ổn
  EE.register({
    id:'ee_closed_mind_unstable',
    category:'quan',
    group:'inner_conflict',
    title:'Tâm cảnh bất ổn',
    description:'Thời gian bế quan dài ngày, tâm cảnh ngươi bắt đầu dao động, không thể tập trung.',
    conditions:(s,ee)=>ee.pending==='ee_closed_mind_unstable'||ProgressiveCultivation.daoHeart(s),
    cooldown:{turns:5,months:30},
    weight:3,
    choices:[
      {
        id:'pause',
        label:'Tạm dừng bế quan để điều chỉnh tâm cảnh',
        effects:{months:3,seclusionInstability:-12,seclusionExit:true,log:'Ngươi tạm dừng, điều chỉnh tâm trạng, sau đó cảm thấy dễ chịu hơn.'}
      },
      {
        id:'force',
        label:'Tự trấn tĩnh, tiếp tục bế quan',
        chance:0.5,
        success:{effects:{qiScale:5,seclusionInstability:-12,log:'Ngươi tự khắc phục được, tâm cảnh ổn định trở lại.'}},
        failure:{effects:{months:4,log:'Tâm cảnh quá loạn, bế quan không vào được, hao phí thời gian.'}}
      }
    ]
  });

  // B3. Công pháp vận hành thông suốt
  EE.register({
    id:'ee_closed_smooth',
    category:'quan',
    group:'foundation',
    title:'Công pháp vận hành thông suốt',
    description:'Khi bế quan, công pháp trong cơ thể ngươi đột nhiên vận hành vô cùng mượt mà.',
    conditions:{realm:{min:0}},
    cooldown:{turns:5,months:24},
    weight:2,
    choices:[
      {
        id:'seize',
        label:'Tận dụng thời điểm, tu luyện tăng cường',
        effects:{months:4,qiScale:15,timedStatus:'clear_flow',log:'Công pháp vận hành thông suốt. Trong sáu tháng tới, bế quan nhận thêm 10% tu vi.',logColor:'g'}
      }
    ]
  });

  // B4. Đan dược phát huy tác dụng
  EE.register({
    id:'ee_closed_medicine_effect',
    category:'quan',
    group:'pill_meditation',
    title:'Đan dược phát huy tác dụng',
    description:'Trong người ngươi còn có dược lực từ viên đan trước đó, bây giờ bắt đầu phát huy tác dụng.',
    conditions:{items:{pill:1}},
    cooldown:{turns:4,months:24},
    weight:2,
    choices:[
      {
        id:'use_pill',
        label:'Dùng Tụ Linh Đan hỗ trợ bế quan (tốn 1 viên)',
        conditions:{items:{pill:1}},
        effects:{pill:-1,qiScale:20,months:2,log:'Dược lực đan dược trộn vào bế quan, tu vi tăng mạnh.',logColor:'y'}}
      ,
      {
        id:'save_pill',
        label:'Tiết kiệm đan dược, tự tu luyện',
        effects:{qiScale:5,log:'Ngươi tiết kiệm đan dược, chỉ dựa vào bản thân tu luyện.'}
      }
    ]
  });

  // B5. Linh khí trong động phủ cạn dần
  EE.register({
    id:'ee_closed_qi_depleted',
    category:'quan',
    group:'qi_flow',
    title:'Linh khí cạn dần',
    description:'Linh khí trong động phủ bị hút cạn một phần, hiệu quả bế quan giảm.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'stone_nourish',
        label:'Bồi dưỡng bằng linh thạch (tốn 3 linh thạch)',
        conditions:{items:{stone:3}},
        effects:{stone:-3,qiScale:10,months:3,log:'Ngươi dùng linh thạch bồi dưỡng động phủ, hiệu quả bế quan khôi phục.',logColor:'g'}
      },
      {
        id:'reduce',
        label:'Giảm cường độ bế quan',
        effects:{months:6,qiScale:2,log:'Ngươi giảm cường độ, linh khí cạn chậm hơn nhưng hiệu quả cũng thấp.'}}
    ]
  });

  // B6. Ngộ ra một tầng công pháp
  EE.register({
    id:'ee_closed_realm_insight',
    category:'quan',
    group:'insight',
    title:'Ngộ ra một tầng công pháp',
    description:'Trong lúc bế quan, ngươi ngộ ra một tầng mới của công pháp đang tu.',
    conditions:{realm:{min:1}},
    cooldown:{turns:6,months:36},
    weight:2,
    choices:[
      {
        id:'study_new',
        label:'Nghiên cứu tầng công pháp mới',
        effects:{months:5,mult:0.02,qiScale:8,log:'Ngươi nghiên cứu thành công, hệ số tu luyện của kiếp này tăng thêm 0,02.',logColor:'y'}}
      ,
      {
        id:'keep_old',
        label:'Giữ nguyên công pháp cũ',
        effects:{qiScale:4,log:'Ngươi quyết định không đổi công pháp, tiếp tục theo nhịp cũ.'}
      }
    ]
  });

  // B7. Tâm ma sinh ra
  EE.register({
    id:'ee_closed_demon_arise',
    category:'quan',
    group:'inner_conflict',
    title:'Tâm ma sinh ra',
    description:'Bế quan lâu ngày, tâm ma trong lòng ngươi dậy sóng, đây là thử thách về tâm cảnh.',
    conditions:(s,ee)=>ee.pending==='ee_closed_demon_arise'||ProgressiveCultivation.innerDemon(s),
    cooldown:{turns:5,months:30},
    weight:2,
    choices:[
      {
        id:'confront',
        label:'Đối đầu với tâm ma',
        chance:0.5,
        success:{effects:{qiScale:15,seclusionInstability:-20,log:'Ngươi chiến thắng tâm ma, đạo tâm thâm thúy hơn trước.',logColor:'y'}},
        failure:{effects:{months:6,seclusionInstability:15,log:'Tâm ma quá mạnh, ngươi dao động tâm cảnh, nhiều thời gian trôi qua.'}}
      },
      {
        id:'suppress',
        label:'Áp chế tâm ma, không để nó dậy sóng',
        effects:{months:4,qiScale:2,log:'Ngươi áp chế tâm ma, bế quan tiếp tục nhưng chẳng có tiến bộ lớn.'}}
    ]
  });

  // B8. Căn cơ được củng cố
  EE.register({
    id:'ee_closed_foundation_solid',
    category:'quan',
    group:'foundation',
    title:'Căn cơ được củng cố',
    description:'Thời gian tĩnh tu giúp ngươi củng cố căn cơ, chuẩn bị tốt hơn cho lần đột phá tiếp theo.',
    conditions:{realm:{min:0}},
    cooldown:{turns:5,months:24},
    weight:2,
    choices:[
      {
        id:'consolidate',
        label:'Tiếp tục củng cố căn cơ',
        effects:{months:3,qiScale:6,log:'Sau ba tháng củng cố căn cơ, tu vi của ngươi tăng thêm.',logColor:'g'}}
      ,
      {
        id:'prepare_break',
        label:'Chuẩn bị đột phá ngay',
        effects:{qiScale:10,log:'Ngươi cảm thấy căn cơ đủ vững, chuẩn bị cho lần đột phá tới.'}
      }
    ]
  });

  // B9. Có người đến quấy nhiễu
  EE.register({
    id:'ee_closed_visitor',
    category:'quan',
    group:'encounter',
    title:'Có người đến quấy nhiễu',
    description:'Trong lúc bế quan, có người đến động phủ của ngươi, muốn gặp mặt.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:20},
    weight:3,
    choices:[
      {
        id:'meet',
        label:'Tiếp khách, nghe có gì',
        effects:{stone:+1,months:2,log:'Người đến dành cho ngươi một ít linh thạch và một số tin tức.',logColor:'g'}}
      ,
      {
        id:'refuse',
        label:'Từ chối tiếp khách, tiếp tục bế quan',
        effects:{qiScale:4,log:'Ngươi từ chối mọi ngoại giao, tập trung hoàn toàn vào tu luyện.'}
      }
    ]
  });

  // B10. Xuất hiện dị tượng
  EE.register({
    id:'ee_closed_anomaly',
    category:'quan',
    group:'omen',
    title:'Dị tượng xuất hiện',
    description:'Khi bế quan, động phủ xuất hiện những ánh sáng lạ, có thể là cơ hội cũng có thể thu hút sự chú ý.',
    conditions:{realm:{min:1}},
    cooldown:{turns:5,months:30},
    weight:2,
    choices:[
      {
        id:'comprehend',
        label:'Lĩnh ngộ dị tượng',
        chance:0.4,
        success:{effects:{qiScale:20,mult:0.01,log:'Ngươi lĩnh ngộ từ dị tượng, tu vi và tốc độ tu luyện tăng!',logColor:'y'}},
        failure:{effects:{months:4,log:'Dị tượng chỉ là hiện tượng tự nhiên, ngươi không lĩnh ngộ được gì.'}}
      },
      {
        id:'hide',
        label:'Che giấu dị tượng, tránh thu hút chú ý',
        effects:{log:'Ngươi che giấu mọi dấu hiệu, tránh được ánh mắt không mong muốn.'}}
    ]
  });

  // ---------------- C. THÁM HIỂM (15 sự kiện) ----------------

  // C1. Hang động bí ẩn
  EE.register({
    id:'ee_explore_cave',
    category:'explore',
    group:'ancient_site',
    title:'Hang động bí ẩn',
    description:'Ngươi phát hiện một hang động sâu bên sườn núi, bên trong có ánh sáng lạ rò rỉ ra.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:18},
    weight:3,
    choices:[
      {
        id:'enter',
        label:'Vào hang tìm hạt cổ và linh thạch',
        chance:0.5,
        success:{effects:{gardenReward:'ancient',stone:+2,qiScale:5,log:'Trong hang có một mạch linh thạch nhỏ, ngươi thu được 2 linh thạch.',logColor:'g'}},
        failure:{effects:{months:2,log:'Hang động trống rỗng, ngươi chỉ bỏ lỡ thời gian.'}}
      },
      {
        id:'stay_out',
        label:'Không vào, từ chối rủi ro',
        effects:{log:'Ngươi quyết định không vào hang, an toàn hơn.'}}
    ]
  });

  // C2. Cổ trận
  EE.register({
    id:'ee_explore_ancient_array',
    category:'explore',
    group:'ancient_site',
    title:'Cổ trận ngừng vận chuyển',
    description:'Trong rừng sâu, ngươi phát hiện một cổ trận đã bị thời gian làm mờ, có thể có di vật bên trong.',
    conditions:{realm:{min:1}},
    cooldown:{turns:5,months:24},
    weight:2,
    choices:[
      {
        id:'break',
        label:'Thử phá trận',
        chance:0.45,
        success:{effects:{stone:+3,qiScale:8,log:'Ngươi phá được cổ trận, tìm được 3 linh thạch và một ít tu vi.',logColor:'y'}},
        failure:{effects:{months:3,hurt:1,log:'Trận pháp phản phệ, ngươi bị thương nhẹ và bị kẹt trong trận một thời gian.',logColor:'b'}}
      },
      {
        id:'avoid',
        label:'Không chạm vào cổ trận',
        effects:{log:'Ngươi tránh xa cổ trận, không muốn rước họa.'}}
    ]
  });

  // C3. Di tích
  EE.register({
    id:'ee_explore_ruins',
    category:'explore',
    group:'ancient_site',
    title:'Di tích cổ xưa',
    description:'Ngươi đi vào một khu di tích bỏ hoang, vách đá ghi chép những câu chuyện cổ xưa.',
    conditions:{realm:{min:0}},
    cooldown:{turns:5,months:30},
    weight:2,
    choices:[
      {
        id:'read',
        label:'Đọc vách đá di tích',
        chance:0.4,
        success:{effects:{qiScale:6,log:'Ngươi đọc được một ít kinh nghiệm từ vách đá, tu vi tăng nhẹ.',logColor:'g'}},
        failure:{effects:{months:2,log:'Chữ khắc trên tường đá đã mờ, chẳng đọc được gì.'}}
      },
      {
        id:'search',
        label:'Tìm kiếm di vật trong di tích',
        chance:0.3,
        success:{effects:{stone:+2,log:'Ngươi tìm được 2 linh thạch trong di tích.',logColor:'g'}},
        failure:{effects:{months:3,log:'Ngươi tìm kiếm lâu mà chẳng tìm thấy gì.'}}
      }
    ]
  });

  // C4. Tán tu bị thương
  EE.register({
    id:'ee_explore_rogue_cultivator',
    category:'explore',
    group:'rescue',
    title:'Một tu sĩ bị thương bên đường',
    description:'Dưới gốc cổ thụ, một nữ tán tu áo xám đang cố điều tức. Hơi thở đứt quãng, chiếc túi trữ vật rơi ngay bên cạnh.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:24},
    weight:4,
    choices:[
      {
        id:'rescue',
        label:'Cứu giúp (tốn 1 Hồi Thương Đan)',
        conditions:{items:{heal:1},chain:{id:'rescue_chain',started:false}},
        effects:{heal:-1,stone:+2,log:'Vị tán tu uống đan, tự xưng là Tống Vân và tặng ngươi 2 linh thạch để tạ ơn.',logColor:'g'},unlock:'ee_rescue_friend',chain:{id:'rescue_chain',step:1,branch:'rescued'}
      },
      {
        id:'ask',
        label:'Hỏi thăm nguyên nhân',
        effects:{log:'Tu sĩ kể cho ngươi nghe về một khu vực nguy hiểm gần đây.'}
      },
      {
        id:'leave',
        label:'Rời đi, không can thiệp',
        effects:{log:'Ngươi không muốn rước họa, lặng lẽ rời đi.'}
      },
      {
        id:'check_bag',
        label:'Kiểm tra túi trữ vật',
        chance:0.6,
        success:{effects:{stone:+1,log:'Ngươi tìm được 1 linh thạch trong túi trữ vật.'}},
        failure:{effects:{log:'Vị tán tu bắt gặp ngươi đang lục túi, giận dữ giật lại rồi bỏ đi.'}}
      }
    ]
  });

  // C5. Thương nhân
  EE.register({
    id:'ee_explore_merchant',
    category:'explore',
    group:'trade',
    title:'Thương nhân du lịch',
    description:'Một thương nhân bí ẩn đi ngang qua, mang theo các loại linh dược và linh thạch để giao dịch.',
    conditions:{items:{stone:2}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'buy_pill',
        label:'Mua 1 Tụ Linh Đan (2 linh thạch)',
        conditions:{items:{stone:2}},
        effects:{stone:-2,pill:1,log:'Ngươi mua được 1 viên Tụ Linh Đan.',logColor:'g'}}
      ,
      {
        id:'buy_herb',
        label:'Mua 2 linh thảo và một hạt giống (2 linh thạch)',
        conditions:{items:{stone:2}},
        effects:{gardenReward:'seed',stone:-2,herb:2,log:'Ngươi mua được 2 gốc linh thảo.',logColor:'g'}}
      ,
      {
        id:'just_look',
        label:'Chỉ xem rồi đi',
        effects:{log:'Ngươi dạo một vòng rồi rời đi, không mua gì.'}}
    ]
  });

  // C6. Cơ duyên - tàn quyển
  EE.register({
    id:'ee_explore_opportunity',
    category:'explore',
    group:'insight',
    title:'Nhặt được tàn quyển',
    description:'Trong một khu di tích, ngươi nhặt được một mảnh tàn quyển ghi chép công pháp cổ.',
    conditions:{realm:{min:0}},
    cooldown:{turns:6,months:36},
    weight:2,
    choices:[
      {
        id:'study',
        label:'Nghiên cứu tàn quyển',
        effects:{months:3,qiScale:6,log:'Ngươi dành thời gian nghiên cứu, thu được một ít kinh nghiệm tu hành.',logColor:'g'}}
      ,
      {
        id:'sell',
        label:'Bán tàn quyển cho thương nhân',
        effects:{stone:+3,log:'Ngươi bán tàn quyển, nhận được 3 linh thạch.',logColor:'g'}}
      ,
      {
        id:'keep',
        label:'Giữ lại để ngày sau',
        effects:{eventItems:{scrollFragment:1},log:'Ngươi giữ tàn quyển, hy vọng một ngày có thể dùng được.'}}
    ]
  });

  // C7. Nguy hiểm - yêu thú
  EE.register({
    id:'ee_explore_danger',
    category:'explore',
    group:'wilderness_hazard',
    title:'Gặp yêu thú',
    description:'Trong rừng sâu, ngươi bị một yêu thú cản đường, nó nhìn ngươi như nhìn con mồi.',
    conditions:{realm:{min:1}},
    cooldown:{turns:5,months:30},
    weight:3,
    choices:[
      {
        id:'fight',
        label:'Quyết chiến (có thể bị thương)',
        chance:0.4,
        success:{effects:{stone:+3,herb:1,log:'Ngươi đánh bại yêu thú, thu được linh thạch và linh thảo.',logColor:'y'}},
        failure:{effects:{hurt:1,months:2,qiLoss:0.1,log:'Ngươi bị yêu thú đả thương, kinh mạch hao tổn.',logColor:'b'}}
      },
      {
        id:'run',
        label:'Bỏ chạy, tránh giao chiến',
        effects:{months:1,log:'Ngươi chạy thoát được yêu thú nhưng mất đi một ít thời gian.'}}
    ]
  });

  // C8. Độc chướng
  EE.register({
    id:'ee_explore_poison',
    category:'explore',
    group:'wilderness_hazard',
    title:'Độc chướng độc hại',
    description:'Ngươi đi vào một khu vực có sương mù màu xanh, dường như có độc khí trong không khí.',
    conditions:{realm:{min:0}},
    cooldown:{turns:4,months:20},
    weight:2,
    choices:[
      {
        id:'hold_breath',
        label:'Nín thở, chạy qua nhanh',
        effects:{months:1,log:'Ngươi trị hơi thở chạy qua khu vực độc khí.'}}
      ,
      {
        id:'use_pill',
        label:'Dùng Hồi Thương Đan giải độc (tốn 1 viên)',
        conditions:{items:{heal:1}},
        effects:{heal:-1,log:'Hồi Thương Đan giúp ngươi giải độc thành công.',logColor:'g'}}
      ,
      {
        id:'turn_back',
        label:'Rút lui ngay',
        effects:{log:'Ngươi quyết định không đi vào khu vực độc khí.'}}
    ]
  });

  // C9. Cạm bẫy
  EE.register({
    id:'ee_explore_trap',
    category:'explore',
    group:'wilderness_hazard',
    title:'Cạm bẫy cổ đại',
    description:'Ngươi vô tình bước vào một cạm bẫy được thiết lập bởi người cũ.',
    conditions:{realm:{min:0}},
    cooldown:{turns:5,months:24},
    weight:2,
    choices:[
      {
        id:'disarm',
        label:'Thử phá cạm bẫy',
        chance:0.5,
        success:{effects:{stone:+1,log:'Ngươi phá được cạm bẫy, tìm được 1 linh thạch.',logColor:'g'}},
        failure:{effects:{hurt:1,months:2,log:'Cạm bẫy kích hoạt, ngươi bị thương nhẹ.',logColor:'b'}}
      },
      {
        id:'avoid',
        label:'Tránh xa cạm bẫy',
        effects:{log:'Ngươi nhận ra cạm bẫy và tránh đi.'}}
    ]
  });

  // C10. Giao dịch bí ẩn
  EE.register({
    id:'ee_explore_trade',
    category:'explore',
    group:'trade',
    title:'Thương nhân bí ẩn',
    description:'Trong rừng, một lữ khách ngỏ ý trao đổi vật phẩm với ngươi.',
    conditions:{items:{stone:3}},
    cooldown:{turns:6,months:36},
    weight:2,
    choices:[
      {
        id:'trade_stone',
        label:'Trao 3 linh thạch lấy 1 bí mật',
        conditions:{items:{stone:3}},
        effects:{stone:-3,qiScale:4,log:'Ngươi đổi lấy một bí mật về linh mạch gần đây.',logColor:'y'}}
      ,
      {
        id:'trade_herb',
        label:'Trao 2 linh thảo lấy 1 linh thạch',
        conditions:{items:{herb:2}},
        effects:{herb:-2,stone:+1,log:'Ngươi đổi lấy 1 linh thạch.',logColor:'g'}}
      ,
      {
        id:'refuse_trade',
        label:'Từ chối giao dịch',
        effects:{log:'Ngươi không tin tưởng người lạ, từ chối giao dịch.'}}
    ]
  });

  // C11. Tranh chấp
  EE.register({
    id:'ee_explore_dispute',
    category:'explore',
    group:'encounter',
    title:'Hai tu sĩ tranh chấp',
    description:'Hai tu sĩ đang cãi nhau vì một chiếc túi trữ vật rơi trên đất.',
    conditions:{realm:{min:1}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'help_one',
        label:'Giúp một bên hòa giải',
        conditions:{items:{stone:1}},
        effects:{stoneCost:1,stone:2,log:'Ngươi dùng 1 linh thạch để giúp họ và nhận lại 2 linh thạch.',logColor:'g'}}
      ,
      {
        id:'take_bag',
        label:'Lấy túi trữ vật khi hai bên phân tâm',
        chance:0.4,
        success:{effects:{stone:+3,log:'Ngươi lấy được túi trữ vật, trong đó có 3 linh thạch.',logColor:'y'}},
        failure:{effects:{hurt:1,months:2,log:'Hai tu sĩ phát hiện, đánh ngươi thương nhẹ.',logColor:'b'}}
      },
      {
        id:'leave_dispute',
        label:'Rời đi',
        effects:{log:'Ngươi không muốn tham gia vào chuyện này.'}}
    ]
  });

  // C12. Linh tuyền
  EE.register({
    id:'ee_explore_spirit_vein',
    category:'explore',
    group:'spirit_vein',
    title:'Phát hiện linh tuyền',
    description:'Ngươi tìm thấy một mạch nước linh khí trong lòng đất, dịu dàng và tinh khiết.',
    conditions:[{realm:{min:1}},(s,ee)=>ee.pending==='ee_explore_spirit_vein'||LinhDuoc.springRoom(s)>0],
    cooldown:{turns:5,months:36},
    weight:2,
    choices:[
      {
        id:'absorb_vein',
        label:'Hấp thụ từ linh tuyền · thu tối đa 12 linh dịch',
        effects:{gardenReward:'spring',months:2,qiScale:10,log:'Ngươi ngồi tĩnh tâm bên linh tuyền, tu vi tăng rõ rệt.',logColor:'g'}}
      ,
      {
        id:'mark_vein',
        label:'Đánh dấu và trở về sau',
        effects:{log:'Ngươi đánh dấu vị trí linh tuyền, có thể quay lại sau.'}}
    ]
  });

  // C13. Bia đá cổ
  EE.register({
    id:'ee_explore_stele',
    category:'explore',
    group:'insight',
    title:'Bia đá cổ',
    description:'Trong một khu rừng yên tĩnh, ngươi tìm thấy một bia đá cổ khắc những lời dạy.',
    conditions:{realm:{min:0}},
    cooldown:{turns:6,months:48},
    weight:2,
    choices:[
      {
        id:'read_stele',
        label:'Đọc bài khắc trên bia',
        chance:0.45,
        success:{effects:{mult:0.02,qiScale:5,log:'Ngươi lĩnh ngộ từ bia đá, hệ số tu luyện của kiếp này tăng thêm 0,02.',logColor:'y'}},
        failure:{effects:{months:3,log:'Ngươi đọc không hiểu nội dung trên bia đá.'}}
      },
      {
        id:'ignore_stele',
        label:'Không đọc',
        effects:{log:'Ngươi bỏ qua bia đá, tiếp tục đường đi.'}}
    ]
  });

  // C14. Nhân quả - cứu người
  EE.register({
    id:'ee_explore_karma',
    category:'explore',
    group:'rescue',
    title:'Cứu người gặp nạn',
    description:'Ngươi gặp một người thường bị rơi xuống vực sâu, có thể cứu hoặc bỏ qua.',
    conditions:{realm:{min:0}},
    cooldown:{turns:5,months:30},
    weight:3,
    choices:[
      {
        id:'save',
        label:'Cứu người (tốn 3 tháng, được tặng 1 linh thạch)',
        effects:{months:3,stone:+1,log:'Người gặp nạn được cứu lên, gửi ngươi 1 linh thạch để tạ ơn.',logColor:'g'}
      },
      {
        id:'ignore_karma',
        label:'Bỏ qua',
        effects:{log:'Ngươi không muốn can thiệp vào chuyện của người thường.'}}
    ]
  });

  // C15. Sự kiện hiếm - bí cảnh mở cửa
  EE.register({
    id:'ee_explore_rare',
    img:'bicanh',
    category:'explore',
    group:'ancient_site',
    title:'Bí cảnh mở cửa',
    description:'Một bí cảnh nhỏ bỗng nhiên mở ra trước mắt ngươi, bên trong có vô số cơ duyên.',
    conditions:{realm:{min:2},remainingLife:{min:20}},
    cooldown:{turns:8,months:72},
    weight:1,
    choices:[
      {
        id:'enter',
        label:'Vào bí cảnh khám phá',
        chance:0.6,
        success:{effects:{stone:+4,qiScale:15,months:4,log:'Trong bí cảnh ngươi thu hoạch lớn: 4 linh thạch và tu vi tăng mạnh!',logColor:'y'}},
        failure:{effects:{months:6,hurt:1,log:'Bí cảnh nguy hiểm, ngươi bị thương nhẹ và mất nhiều thời gian.',logColor:'b'}}
      },
      {
        id:'avoid_rare',
        label:'Không vào, quá nguy hiểm',
        effects:{log:'Ngươi quyết định không rủi ro vào bí cảnh.'}}
    ]
  });

  // ---------------- D. THÚC LINH THẢO (10 sự kiện) ----------------

  // D1. Linh thảo hấp thụ linh khí
  EE.register({
    id:'ee_plant_absorb',
    category:'plant',
    group:'plant_growth',
    title:'Linh thảo hấp thụ linh khí',
    description:'Cây linh thảo hấp thụ linh khí xung quanh và phát triển tốt hơn dự kiến.',
    conditions:{items:{herb:1}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'encourage',
        label:'Tiếp tục thúc trồng',
        effects:{herb:+1,log:'Cây linh thảo phát triển mạnh, ngươi thu được thêm 1 gốc.',logColor:'g'}}
      ,
      {
        id:'normal',
        label:'Giữ nguyên phương pháp',
        effects:{log:'Ngươi tiếp tục thúc theo cách bình thường.'}}
    ]
  });

  // D2. Sâu linh ăn lá
  EE.register({
    id:'ee_plant_worms',
    category:'plant',
    group:'garden_pests',
    title:'Sâu linh ăn lá',
    description:'Một loài sâu linh xuất hiện trên cây linh thảo, đang ăn các chiếc lá.',
    conditions:{items:{herb:1}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'kill_worms',
        label:'Diệt trừ sâu linh',
        effects:{herb:-1,log:'Ngươi diệt sâu linh nhưng mất đi 1 gốc linh thảo bị hỏng.'}}
      ,
      {
        id:'use_spirit_liquid',
        label:'Dùng linh dịch xua sâu (tốn 1 linh thạch)',
        conditions:{items:{stone:1}},
        effects:{stone:-1,log:'Ngươi dùng linh dịch, sâu linh bỏ đi nhưng tốn 1 linh thạch.'}}
      ,
      {
        id:'ignore_worms',
        label:'Bỏ qua',
        effects:{log:'Ngươi để sâu linh ăn, không muốn can thiệp.'}}
    ]
  });

  // D3. Đất thiếu linh khí
  EE.register({
    id:'ee_plant_poor_soil',
    category:'plant',
    group:'plant_health',
    title:'Đất thiếu linh khí',
    description:'Đất nơi trồng linh thảo thiếu linh khí, cây không thể phát triển tốt.',
    conditions:{items:{herb:1}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'add_stone',
        label:'Bón linh thạch vào đất (tốn 2 linh thạch)',
        conditions:{items:{stone:2}},
        effects:{stone:-2,herb:+1,log:'Sau khi bón linh thạch, cây phát triển, ngươi thu được thêm 1 gốc.',logColor:'g'}}
      ,
      {
        id:'change_soil',
        label:'Thay đất cho cây',
        effects:{months:1,log:'Ngươi thay đất, nhưng cây cần thời gian để khôi phục.'}}
      ,
      {
        id:'give_up',
        label:'Bỏ cây',
        effects:{herb:-1,log:'Ngươi quyết định bỏ cây, mất 1 gốc linh thảo.'}}
    ]
  });

  // D4. Xuất hiện biến dị
  EE.register({
    id:'ee_plant_mutation',
    category:'plant',
    group:'plant_variation',
    title:'Cây linh thảo biến dị',
    description:'Cây linh thảo đột nhiên xuất hiện hoa màu tím, khác mọi giống cây ngươi từng thấy.',
    conditions:{items:{herb:1}},
    cooldown:{turns:5,months:36},
    weight:2,
    choices:[
      {
        id:'harvest_flower',
        label:'Thu hoạch hoa ngay',
        effects:{herb:+2,herbQuality:2,log:'Hoa tím mang theo dược lực đặc biệt, ngươi thu được 2 linh thảo thượng phẩm.',logColor:'y'}}
      ,
      {
        id:'observe_flower',
        label:'Quan sát thêm',
        effects:{months:1,log:'Ngươi quan sát hoa tím, chưa quyết định thu hoạch.'}}
    ]
  });

  // D5. Mưa linh khí
  EE.register({
    id:'ee_plant_spirit_rain',
    category:'plant',
    group:'plant_growth',
    title:'Mưa linh khí',
    description:'Trời đổ mưa linh khí, cây linh thảo được tắm trong mưa.',
    conditions:{items:{herb:1}},
    cooldown:{turns:5,months:36},
    weight:2,
    choices:[
      {
        id:'enjoy_rain',
        label:'Để cây tắm mưa linh khí',
        effects:{herb:+1,log:'Cây linh thảo phát triển tốt sau mưa linh khí, thu được thêm 1 gốc.',logColor:'g'}}
    ]
  });

  // D6. Rễ cây bị tổn thương
  EE.register({
    id:'ee_plant_damaged_roots',
    category:'plant',
    group:'plant_health',
    title:'Rễ cây bị tổn thương',
    description:'Rễ cây linh thảo bị côn trùng phá hỏng, cần chữa trị ngay.',
    conditions:{items:{herb:1}},
    cooldown:{turns:4,months:24},
    weight:2,
    choices:[
      {
        id:'treat_roots',
        label:'Chữa trị rễ cây (tốn 1 linh thạch)',
        conditions:{items:{stone:1}},
        effects:{stone:-1,months:1,log:'Ngươi dùng linh thạch chữa trị rễ cây, cây sống sót.',logColor:'g'}}
      ,
      {
        id:'abandon',
        label:'Bỏ cây',
        effects:{herb:-1,log:'Ngươi bỏ cây, mất 1 gốc linh thảo.'}}
    ]
  });

  // D7. Linh thú ăn vụng
  EE.register({
    id:'ee_plant_spirit_beast',
    category:'plant',
    group:'garden_pests',
    title:'Linh thú ăn vụng',
    description:'Một linh thú nhỏ vào vườn thuốc, đang ăn các cây linh thảo.',
    conditions:{items:{herb:1}},
    cooldown:{turns:4,months:24},
    weight:2,
    choices:[
      {
        id:'scare',
        label:'Đuổi linh thú',
        effects:{log:'Ngươi đánh đuổi linh thú, cây vẫn còn.'}}
      ,
      {
        id:'feed',
        label:'Dụ linh thú bằng 1 linh thạch',
        conditions:{items:{stone:1}},
        effects:{stone:-1,log:'Ngươi dùng linh thạch mời linh thú, nó bỏ đi không ăn cây.'}}
      ,
      {
        id:'catch',
        label:'Bắt linh thú',
        chance:0.5,
        success:{effects:{stone:+2,log:'Ngươi bắt được linh thú, bán được 2 linh thạch.',logColor:'y'}},
        failure:{effects:{herb:-1,log:'Linh thú chạy đi nhưng mà ăn được 1 gốc cây trước khi chạy.'}}
      }
    ]
  });

  // D8. Cây xuất hiện hoa lạ
  EE.register({
    id:'ee_plant_strange_flower',
    category:'plant',
    group:'plant_variation',
    title:'Cây xuất hiện hoa lạ',
    description:'Một nụ hoa lạ xuất hiện trên cây linh thảo, tỏa mùi thơm đặc biệt.',
    conditions:{items:{herb:1}},
    cooldown:{turns:5,months:36},
    weight:2,
    choices:[
      {
        id:'harvest_special',
        label:'Thu hoạch hoa đặc biệt',
        effects:{herb:+2,log:'Ngươi thu hoạch được hoa đặc biệt, tương đương 2 gốc linh thảo.',logColor:'g'}}
      ,
      {
        id:'keep_seed',
        label:'Để hoa kết hạt tại vườn',
        effects:{months:1,log:'Ngươi để hoa lại trong vườn thêm một tháng để kết hạt.'}}
    ]
  });

  // D9. Cỏ dại tranh linh khí
  EE.register({
    id:'ee_plant_weeds',
    category:'plant',
    group:'garden_pests',
    title:'Cỏ dại tranh linh khí',
    description:'Cỏ dại xung quanh cây linh thảo đang tranh đoạt linh khí, cần dọn dẹp.',
    conditions:{items:{herb:1}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'weed',
        label:'Dọn dẹp cỏ dại',
        effects:{months:1,log:'Ngươi dọn dẹp cỏ dại, cây linh thảo được linh khí đầy đủ.'}}
      ,
      {
        id:'ignore_weeds',
        label:'Bỏ qua',
        effects:{log:'Ngươi để cỏ dại còn, cây phát triển chậm hơn.'}}
    ]
  });

  // D10. Linh thảo kết hạt
  EE.register({
    id:'ee_plant_seeds',
    category:'plant',
    group:'plant_growth',
    title:'Linh thảo kết hạt',
    description:'Cây linh thảo đã trưởng thành và kết hạt, có thể giữ hạt giống để trồng tiếp.',
    conditions:{items:{herb:1}},
    cooldown:{turns:5,months:36},
    weight:2,
    choices:[
      {
        id:'harvest_seeds',
        label:'Thu hoạch một gốc, giữ hạt lại trong vườn',
        effects:{gardenReward:'seed',herb:+1,log:'Ngươi thu hoạch được 1 gốc linh thảo, còn hạt để lại trong vườn.',logColor:'g'}}
      ,
      {
        id:'sell_seeds',
        label:'Bán hạt giống',
        effects:{stone:+2,log:'Ngươi bán hạt giống, nhận được 2 linh thạch.',logColor:'g'}}
    ]
  });

  // ---------------- E. LUYỆN ĐAN (10 sự kiện) ----------------

  // E1. Hỏa hầu ổn định
  EE.register({
    id:'ee_alch_stable_fire',
    category:'alchemy',
    group:'fire_control',
    title:'Hỏa hầu ổn định',
    description:'Lửa dưới lò đan cháy ổn định, nhiệt độ thích hợp cho việc luyện đan.',
    conditions:{items:{herb:3}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'proceed',
        label:'Tiếp tục luyện đan',
        effects:{alch:+1,qiScale:4,log:'Hỏa hầu ổn định giúp ngươi tích lũy kinh nghiệm và tăng thêm chút tu vi.',logColor:'g'}}
    ]
  });

  // E2. Hỏa diễm bất ổn
  EE.register({
    id:'ee_alch_unstable_fire',
    category:'alchemy',
    group:'fire_control',
    title:'Hỏa diễm bất ổn',
    description:'Hỏa lực trong lò đan lúc lớn lúc nhỏ, khó kiểm soát.',
    conditions:{items:{herb:3}},
    cooldown:{turns:4,months:24},
    weight:3,
    choices:[
      {
        id:'adjust',
        label:'Điều chỉnh nhiệt độ',
        effects:{months:1,log:'Ngươi điều chỉnh hỏa lực, tránh được hỏng đan.'}}
      ,
      {
        id:'force',
        label:'Cưỡng ép luyện',
        chance:0.5,
        success:{effects:{pill:1,alch:+1,log:'May mắn, ngươi thu được 1 Tụ Linh Đan phụ phẩm dù hỏa lực bất ổn.',logColor:'y'}},
        failure:{effects:{herb:-3,log:'Hỏa lực quá lớn, đan bị hỏng, mất 3 gốc linh thảo.',logColor:'b'}}
      }
    ]
  });

  // E3. Dược tính xung đột
  EE.register({
    id:'ee_alch_medicine_surge',
    category:'alchemy',
    group:'ingredients',
    title:'Dược tính xung đột',
    description:'Dược tính của linh thảo trong lò bỗng nhiên xung đột, cần điều chỉnh phương thuốc.',
    conditions:{items:{herb:3}},
    cooldown:{turns:4,months:24},
    weight:2,
    choices:[
      {
        id:'adjust_recipe',
        label:'Điều chỉnh phương thuốc',
        effects:{months:1,qiScale:3,log:'Ngươi điều chỉnh phương thuốc, dược tính được cân bằng lại.',logColor:'g'}}
      ,
      {
        id:'ignore_surge',
        label:'Không điều chỉnh',
        chance:0.4,
        success:{effects:{pill:2,log:'Đan dược chất lượng cao do dược tính mạnh.',logColor:'y'}},
        failure:{effects:{herb:-3,log:'Dược tính quá mạnh, đan bị hỏng.',logColor:'b'}}
      }
    ]
  });

  // E4. Lò đan rung chuyển
  EE.register({
    id:'ee_alch_furnace_shake',
    category:'alchemy',
    group:'furnace_damage',
    title:'Lò đan rung chuyển',
    description:'Lò đan đột nhiên rung chuyển, có nguy cơ làm hỏng một phần nguyên liệu.',
    conditions:{items:{herb:3}},
    cooldown:{turns:4,months:24},
    weight:2,
    choices:[
      {
        id:'steady',
        label:'Bưng đỡ lò đan',
        effects:{months:1,herb:-1,log:'Ngươi bưng đỡ lò, nhưng vẫn mất 1 gốc linh thảo do rung.'}}
      ,
      {
        id:'continue_shake',
        label:'Tiếp tục đỡ',
        chance:0.5,
        success:{effects:{pill:1,alch:+1,log:'May mắn, đan vẫn thành.',logColor:'y'}},
        failure:{effects:{herb:-3,hurt:1,log:'Lò đan rung mạnh, 3 linh thảo bị hỏng và ngươi bị thương nhẹ.',logColor:'b'}}
      }
    ]
  });

  // E5. Hương đan lan tỏa
  EE.register({
    id:'ee_alch_fragrance',
    category:'alchemy',
    group:'pill_quality',
    title:'Hương đan lan tỏa',
    description:'Một loại hương thơm từ lò đan lan tỏa ra, dấu hiệu đan dược sắp thành.',
    conditions:{items:{herb:3}},
    cooldown:{turns:5,months:30},
    weight:2,
    choices:[
      {
        id:'wait',
        label:'Đợi đan thành',
        effects:{pill:1,alch:+1,log:'Hương đan báo hiệu đan thành công, thu được 1 viên.',logColor:'g'}}
      ,
      {
        id:'rush',
        label:'Mở lò sớm',
        chance:0.5,
        success:{effects:{pill:1,log:'May mắn, đan vẫn thành.',logColor:'y'}},
        failure:{effects:{herb:-3,log:'Mở lò sớm khiến đan không thành, 3 linh thảo bị hỏng.',logColor:'b'}}
      }
    ]
  });

  // E6. Đan dược có tạp chất
  EE.register({
    id:'ee_alch_impure',
    category:'alchemy',
    group:'pill_quality',
    title:'Đan dược có tạp chất',
    description:'Đan dược thành công nhưng có tạp chất, chất lượng không cao.',
    conditions:{items:{herb:3}},
    cooldown:{turns:4,months:24},
    weight:2,
    choices:[
      {
        id:'refine_again',
        label:'Luyện lại để loại bỏ tạp chất',
        effects:{months:2,herb:-1,pill:1,alch:+1,log:'Sau khi luyện lại, chất lượng đan cải thiện.',logColor:'g'}}
      ,
      {
        id:'accept_impure',
        label:'Chấp nhận chất lượng thấp',
        effects:{pill:1,alch:+1,log:'Ngươi chấp nhận đan có tạp chất, vẫn có thể dùng.',logColor:'g'}}
    ]
  });

  // E7. Xuất hiện đan văn
  EE.register({
    id:'ee_alch_dan_pattern',
    category:'alchemy',
    group:'pill_quality',
    title:'Đan văn xuất hiện',
    description:'Trên vỏ đan hiện ra những hoa văn lạ, dấu hiệu đan dược chất lượng cao.',
    conditions:{items:{herb:3}},
    cooldown:{turns:6,months:48},
    weight:2,
    choices:[
      {
        id:'keep_pattern',
        label:'Giữ đan văn, không tiêu hủy',
        effects:{pill:1,pillGrade:'supreme',alch:+2,log:'Đan có hoa văn, chất lượng cực phẩm!',logColor:'y'}}
      ,
      {
        id:'break_pattern',
        label:'Ẩn đan văn, tránh gây chú ý',
        effects:{pill:1,alch:+1,log:'Ngươi che giấu đan văn, tránh được sự chú ý.'}}
    ]
  });

  // E8. Nguyên liệu biến dị
  EE.register({
    id:'ee_alch_rare_material',
    category:'alchemy',
    group:'ingredients',
    title:'Nguyên liệu biến dị',
    description:'Một trong các linh thảo dùng để luyện đã biến dị, có thể tạo ra loại đan mới.',
    conditions:{items:{herb:3}},
    cooldown:{turns:5,months:36},
    weight:2,
    choices:[
      {
        id:'try_variant',
        label:'Thử biến thể mới',
        chance:0.5,
        success:{effects:{pill:2,alch:+2,recipe:'essence',log:'Biến thể thành công, thu được 2 viên Tụ Linh Đan.',logColor:'y'}},
        failure:{effects:{herb:-3,log:'Biến thể thất bại, 3 linh thảo bị hỏng.',logColor:'b'}}
      },
      {
        id:'use_normal',
        label:'Dùng cách truyền thống',
        effects:{pill:1,alch:+1,log:'Ngươi dùng cách truyền thống, thu được 1 viên đan.',logColor:'g'}}
    ]
  });

  // E9. Khống chế hỏa hầu thành công
  EE.register({
    id:'ee_alch_fire_control',
    category:'alchemy',
    group:'fire_control',
    title:'Khống chế hỏa hầu thành công',
    description:'Ngươi kiểm soát được hỏa lực hoàn hảo, đây là kinh nghiệm quý giá.',
    conditions:{items:{herb:3}},
    cooldown:{turns:5,months:30},
    weight:2,
    choices:[
      {
        id:'record_exp',
        label:'Ghi lại kinh nghiệm',
        effects:{alch:+2,qiScale:5,recipe:'detox',log:'Ngươi ghi lại kinh nghiệm khống chế hỏa, kinh nghiệm luyện đan tăng 2.',logColor:'g'}}
      ,
      {
        id:'immediate_use',
        label:'Dùng ngay để luyện',
        effects:{pill:1,alch:+1,log:'Ngươi áp dụng ngay, thu được 1 viên đan.',logColor:'g'}}
    ]
  });

  // E10. Lò đan xuất hiện vết nứt
  EE.register({
    id:'ee_alch_crack',
    category:'alchemy',
    group:'furnace_damage',
    title:'Lò đan xuất hiện vết nứt',
    description:'Lò đan của ngươi có vết nứt nhỏ, cần sửa chữa trước lần luyện tiếp theo.',
    conditions:{items:{herb:3}},
    cooldown:{turns:5,months:36},
    weight:2,
    choices:[
      {
        id:'repair',
        label:'Sửa chữa lò đan (tốn 2 linh thạch)',
        conditions:{items:{stone:2}},
        effects:{stone:-2,log:'Ngươi sửa chữa lò đan, có thể tiếp tục luyện sau.',logColor:'g'}}
      ,
      {
        id:'ignore_crack',
        label:'Tiếp tục dùng lò nứt',
        chance:0.4,
        success:{effects:{pill:1,log:'May mắn, lò nứt không ảnh hưởng nhiều.',logColor:'y'}},
        failure:{effects:{herb:-3,hurt:1,log:'Lò nứt vỡ, 3 linh thảo bị hỏng và ngươi bị thương nhẹ.',logColor:'b'}}
      }
    ]
  });

  // ================================================================
  // CHAINS – SUY KIẾN LIÊN KẾT
  // ================================================================

  // Chain 1: Hạt giống bí ẩn (Khám phá → Gieo trồng → Biến dị → Luyện đan → Tu luyện)
  EE.register({
    id:'ee_seed_found',
    img:'mysterySeed',
    category:'explore',
    group:'discovery',
    title:'Hạt giống bí ẩn',
    description:'Trong một khu di tích, ngươi tìm thấy một hạt giống kỳ lạ, không rõ thuộc loài nào.',
    conditions:{realm:{min:0}},
    cooldown:{turns:6,months:48},
    weight:2,
    chain:{id:'secret_seed',step:1,isStart:true},
    choices:[
      {
        id:'take_seed',
        label:'Nhặt hạt giống về',
        effects:{eventItems:{mysterySeed:1},log:'Ngươi nhặt hạt giống bí ẩn về.',logColor:'y'},unlock:'ee_seed_plant',chain:{id:'secret_seed',step:1,branch:'take'}},
      {
        id:'leave_seed',
        label:'Bỏ hạt giống',
        effects:{log:'Ngươi bỏ lại hạt giống.'},chain:{id:'secret_seed',step:1,end:true}}
    ]
  });

  EE.register({
    id:'ee_seed_plant',
    img:'mysterySeed',
    category:'plant',
    group:'plant_growth',
    title:'Gieo hạt giống bí ẩn',
    description:'Hạt giống cần loại đất và linh khí đặc biệt để sinh trưởng.',
    conditions:{chain:{id:'secret_seed',step:1,branch:'take',completed:false}},
    chain:{id:'secret_seed',step:2},
    choices:[
      {
        id:'plant_seed',
        label:'Gieo trồng hạt giống',
        effects:{eventItems:{mysterySeed:-1},months:1,log:'Ngươi gieo hạt giống vào đất linh khí.',logColor:'g'},unlock:'ee_seed_mutate',chain:{id:'secret_seed',step:2,branch:'planted'}},
      {
        id:'sell_seed',
        label:'Bán hạt giống',
        effects:{eventItems:{mysterySeed:-1},stone:+2,log:'Ngươi bán hạt giống, nhận được 2 linh thạch.',logColor:'g'},chain:{id:'secret_seed',step:2,end:true}}
    ]
  });

  EE.register({
    id:'ee_seed_mutate',
    img:'violetFlower',
    category:'plant',
    group:'plant_variation',
    title:'Hạt giống biến dị',
    description:'Cây từ hạt giống bỗng nảy mầm, hoa tím rực rỡ nhưng hoa chưa nở hết.',
    conditions:{chain:{id:'secret_seed',step:2,branch:'planted',completed:false}},
    chain:{id:'secret_seed',step:3},
    choices:[
      {
        id:'wait_flower',
        label:'Đợi hoa nở hoàn toàn',
        effects:{eventItems:{violetFlower:1},months:2,log:'Ngươi đợi hoa nở hoàn toàn.',logColor:'g'},unlock:'ee_seed_alch',chain:{id:'secret_seed',step:3,branch:'waiting'}},
      {
        id:'pick_early',
        label:'Hái sớm',
        effects:{herb:+1,log:'Ngươi hái sớm, thu được 1 gốc linh thảo nhưng hạt giống không còn.'},chain:{id:'secret_seed',step:3,end:true}}
    ]
  });

  EE.register({
    id:'ee_seed_alch',
    img:'violetFlower',
    category:'alchemy',
    group:'ingredients',
    title:'Khám phá dược tính hoa tím',
    description:'Hoa tím từ hạt giống có dược tính lạ, có thể dùng làm nguyên liệu đan dược.',
    conditions:{chain:{id:'secret_seed',step:3,branch:'waiting',completed:false}},
    chain:{id:'secret_seed',step:4},
    choices:[
      {
        id:'make_pill',
        label:'Luyện đan từ hoa tím (tốn 1 linh thảo)',
        conditions:{items:{herb:1}},
        effects:{eventItems:{violetFlower:-1},herb:-1,pill:1,alch:+1,log:'Ngươi luyện thành 1 viên đan từ hoa tím.',logColor:'y'},unlock:'ee_seed_cult',chain:{id:'secret_seed',step:4,branch:'alchemy'}},
      {
        id:'sell_flower',
        label:'Bán hoa tím',
        effects:{eventItems:{violetFlower:-1},stone:+4,log:'Ngươi bán hoa tím, nhận được 4 linh thạch.',logColor:'g'},chain:{id:'secret_seed',step:4,end:true}}
    ]
  });

  EE.register({
    id:'ee_seed_cult',
    img:'bequan',
    category:'cultivation',
    group:'pill_meditation',
    title:'Hiệu quả đặc biệt từ đan hoa tím',
    description:'Dùng đan hoa tím hỗ trợ tu luyện, nhận hiệu quả sau một tháng.',
    conditions:{chain:{id:'secret_seed',step:4,branch:'alchemy',completed:false}},
    chain:{id:'secret_seed',step:5,isEnd:true},
    choices:[
      {
        id:'use_pill_cult',
        label:'Dùng đan hỗ trợ tu luyện',
        conditions:{items:{pill:1}},
        effects:{pill:-1,qiScale:12,months:1,log:'Đan hoa tím giúp tu vi tăng rõ rệt trong thời gian ngắn.',logColor:'y'}
      },
      {
        id:'save_pill_cult',
        label:'Giữ đan cho ngày sau',
        effects:{log:'Ngươi giữ đan hoa tím cho lần sau.'},chain:{id:'secret_seed',step:5,end:true}}
    ]
  });

  // Chain 2: Cứu tán tu → kết giao → nhận tin bí cảnh → tìm truyền thừa
  EE.register({
    id:'ee_rescue_friend',
    category:'general',
    group:'encounter',
    title:'Tán tu tìm bạn đạo',
    description:'Tống Vân đã hồi phục. Vị tán tu áo xám tìm đến tạ ơn và ngỏ ý kết bạn luận đạo.',
    conditions:{chain:{id:'rescue_chain',step:1,branch:'rescued',completed:false},flags:{rescuedCultivator:true}},
    cooldown:{turns:6,months:48},
    weight:2,
    chain:{id:'rescue_chain',step:2},
    choices:[
      {
        id:'accept_friend',
        label:'Chấp nhận làm bạn đạo',
        effects:{stone:+1,log:'Tống Vân tặng ngươi 1 linh thạch làm quà kết giao.',logColor:'g'},unlock:'ee_rescue_secret',chain:{id:'rescue_chain',step:2,branch:'friend'}},
      {
        id:'decline_friend',
        label:'Từ chối',
        effects:{log:'Ngươi từ chối, tán tu đi đường của mình.'},chain:{id:'rescue_chain',step:2,end:true}}
    ]
  });

  EE.register({
    id:'ee_rescue_secret',
    img:'bicanh',
    category:'explore',
    group:'ancient_site',
    title:'Tin tức bí cảnh',
    description:'Tống Vân kể cho ngươi về một bí cảnh nhỏ vừa hé mở sau vách núi.',
    conditions:{chain:{id:'rescue_chain',step:2,branch:'friend',completed:false}},
    chain:{id:'rescue_chain',step:3},
    choices:[
      {
        id:'go_secret',
        label:'Đi theo bạn đến bí cảnh',
        effects:{months:2,stone:+2,log:'Cùng bạn đạo tìm được một ít linh thạch trong bí cảnh.',logColor:'g'},unlock:'ee_rescue_legacy',chain:{id:'rescue_chain',step:3,branch:'went'}},
      {
        id:'stay_secret',
        label:'Không đi',
        effects:{log:'Ngươi không đi theo bạn đạo.'},chain:{id:'rescue_chain',step:3,end:true}}
    ]
  });

  EE.register({
    id:'ee_rescue_legacy',
    img:'scrollFragment',
    category:'general',
    activity:'explore',
    group:'insight',
    title:'Truyền thừa của tiền bối',
    description:'Trong bí cảnh, ngươi tìm thấy một bí kíp ghi chép kinh nghiệm tu hành của tiền bối.',
    conditions:{chain:{id:'rescue_chain',step:3,branch:'went',completed:false}},
    chain:{id:'rescue_chain',step:4,isEnd:true},
    choices:[
      {
        id:'learn_legacy',
        label:'Học tập truyền thừa',
        effects:{months:3,mult:0.02,qiScale:8,log:'Nhờ truyền thừa, hệ số tu luyện của kiếp này tăng thêm 0,02.',logColor:'y'}
      },
      {
        id:'sell_legacy',
        label:'Bán bí kíp',
        effects:{stone:+5,log:'Ngươi bán bí kíp, nhận được 5 linh thạch.',logColor:'g'}}
    ]
  });

  EE.register({
    id:'ee_dao_co_spring',
    category:'explore',activity:'explore',group:'dao_co',maxPerLife:1,weight:1,
    title:'Linh tuyền tẩy mạch',
    img:'daoSpring',
    description:'Một dòng linh tuyền tinh khiết chảy qua vách đá.',
    conditions:(s,ee)=>ee.pending==='ee_dao_co_spring'||DaoCo.canOpportunity(s,'spring'),
    choices:[
      {id:'purify',label:'Tinh lọc bên suối',conditions:s=>DaoCo.canOpportunity(s,'spring'),
        effects:{daoCo:'spring',log:'Linh lực được tẩy luyện.',logColor:'g'}},
      {id:'leave',label:'Rời linh tuyền',effects:{log:'Ngươi rời linh tuyền.'}}
    ]
  });
  EE.register({
    id:'ee_dao_co_cave',
    category:'quan',activity:'quan',group:'dao_co',maxPerLife:1,weight:1,
    title:'Thạch thất dưỡng mạch',
    img:'daoCave',
    description:'Vết khắc trong thạch thất gợi ra cách vận khí dưỡng mạch.',
    conditions:(s,ee)=>ee.pending==='ee_dao_co_cave'||DaoCo.canOpportunity(s,'cave'),
    choices:[
      {id:'strengthen',label:'Vận khí theo vết khắc',conditions:s=>DaoCo.canOpportunity(s,'cave'),
        effects:{daoCo:'cave',log:'Kinh mạch được dưỡng luyện.',logColor:'g'}},
      {id:'leave',label:'Khép cửa đá',effects:{log:'Ngươi khép cửa đá và rời thạch thất.'}}
    ]
  });
  EE.register({
    id:'ee_seclusion_qi_deviation',
    category:'quan',activity:'quan',group:'inner_conflict',weight:2,
    cooldown:{turns:4,months:12},
    title:'Linh khí nghịch hành',
    description:'Tâm cảnh bất ổn khiến linh khí đảo chiều. Ngươi phải quyết định trước khi tiếp tục bế quan.',
    conditions:(s,ee)=>ee.pending==='ee_seclusion_qi_deviation'||
      ProgressiveCultivation.innerDemon(s)&&!!s.seclusion?.active&&s.seclusion.instability>=55,
    choices:[
      {id:'stabilize_exit',label:'Ổn định khí tức rồi xuất quan',
        effects:{months:1,qiLoss:.04,seclusionInstability:-28,seclusionExit:true,
          log:'Ngươi ổn định khí tức và xuất quan để tâm cảnh lắng lại.'}},
      {id:'stabilize_continue',label:'Điều tức, tiếp tục bế quan',
        effects:{months:1,qiLoss:.08,seclusionInstability:-12,
          log:'Ngươi giữ được kinh mạch thông suốt, nhưng tu vi hao tổn.'}},
      {id:'force',label:'Cưỡng ép vận khí',chance:.35,
        success:{effects:{qiScale:8,seclusionInstability:-15,
          log:'Ngươi vượt qua nghịch khí và hiểu thêm về công pháp.',logColor:'g'}},
        failure:{effects:{hurt:1,timedStatus:'inner_demon_seclusion',seclusionInstability:15,qiLoss:.12,
          log:'Linh khí phản phệ, thương thế và tâm ma cùng xuất hiện.',logColor:'b'}}}
    ]
  });
  EE.register({
    id:'ee_breakthrough_preparation',category:'quan',activity:'quan',group:'breakthrough',weight:1,
    title:'Thiên tượng trước bình cảnh',
    description:'Linh khí lắng lại trước khi đột phá lên {realm}. Ngươi chọn cách giữ đạo tâm khi bế quan đột phá.',
    conditions:(s,ee)=>ee.pending==='ee_breakthrough_preparation'||
      !!s.seclusion?.active&&s.seclusion.breakthrough?.kind==='realm'&&s.realm>=1,
    choices:[
      {id:'steady',label:'Điều tức thêm ba tháng, ổn định đạo tâm',
        effects:{months:3,seclusionInstability:-12,log:'Ngươi chậm rãi điều tức, đạo tâm dần ổn định.',logColor:'g'}},
      {id:'continue',label:'Tiếp tục bế quan theo chuẩn bị hiện tại',
        effects:{log:'Ngươi tiếp tục bế quan, giữ nguyên sự chuẩn bị hiện tại.'}}
    ]
  });

  // V2.7: all seclusion encounters remain in the shared Event Engine. The calendar
  // event timer controls frequency; per-ID cooldowns and recent-history selection
  // prevent repeated interruptions during long retreats.
  const seclusionEligible=(id,mode,realmMin=0)=>(s,ee)=>ee.pending===id||
    !!s.seclusion?.active&&s.realm>=realmMin&&(!mode||s.seclusion.mode===mode);
  const positive=[
    ['enlightenment','Nhất niệm đốn ngộ','Một ý niệm thông suốt khiến công pháp trở nên sáng rõ.',{qiScale:5,seclusionInstability:-6,log:'Ngươi ghi nhớ khoảnh khắc đốn ngộ.',logColor:'g'}],
    ['convergence','Linh khí hội tụ','Linh khí tụ lại quanh tĩnh thất, thuận tiện cho một vòng chu thiên.',{qiScale:4,log:'Linh khí hội tụ giúp tu vi tinh tiến.',logColor:'g'}],
    ['daoheart','Đạo tâm minh ngộ','Tạp niệm lắng xuống, đạo tâm vững thêm.',{seclusionInstability:-12,log:'Đạo tâm trở nên tĩnh tại.',logColor:'g'}],
    ['meridian','Kinh mạch cộng hưởng','Kinh mạch cộng hưởng với nhịp linh mạch trong động phủ.',{qiScale:3,seclusionInstability:-4,log:'Linh lực vận hành thông suốt.',logColor:'g'}],
    ['advance','Linh lực tinh tiến','Linh lực trong khí hải trở nên cô đọng.',{qiScale:4,log:'Tu vi tiến thêm một bước.',logColor:'g'}],
    ['heaven','Thiên địa cảm ứng','Một tia đạo vận ngoài trời vọng vào nơi bế quan.',{qiScale:3,seclusionInstability:-5,log:'Ngươi cảm nhận được thiên địa đạo vận.',logColor:'g'}],
    ['loose','Bình cảnh buông lỏng','Bình cảnh trước mắt xuất hiện một khe hở nhỏ.',{qiScale:3,log:'Ngươi thấy con đường phía trước rõ hơn.',logColor:'g'}],
    ['spring','Linh tuyền cộng hưởng','Hơi nước từ linh tuyền thấm vào thạch thất.',{seclusionInstability:-8,log:'Khí tức bên linh tuyền dịu lại.',logColor:'g'}]
  ];
  const negative=[
    ['demon','Tâm ma xâm nhập','Một ký ức cũ khuấy động đạo tâm.',{seclusionInstability:12,log:'Tâm cảnh dao động vì tâm ma.',logColor:'b'}],
    ['reflux','Linh khí nghịch lưu','Linh khí tản mát khiến một vòng chu thiên bị đảo chiều.',{qiLoss:.03,seclusionInstability:6,log:'Một phần tu vi hao hụt vì nghịch khí.',logColor:'b'}],
    ['injury','Kinh mạch tổn thương','Kinh mạch đau nhói sau lần vận khí quá gấp.',{hurt:1,log:'Kinh mạch chịu thương tổn nhẹ.',logColor:'b'}],
    ['poison','Đan độc phát tác','Tạp chất từ đan dược gây cảm giác bỏng rát trong khí hải.',{seclusionInstability:9,log:'Đan độc làm tâm cảnh khó giữ ổn định.',logColor:'b'},'pill'],
    ['wavering','Đạo tâm dao động','Nghi ngờ thoáng qua khiến nhịp thổ nạp rối loạn.',{seclusionInstability:10,log:'Đạo tâm dao động trong chốc lát.',logColor:'b'}],
    ['weak_vein','Linh mạch suy yếu','Linh mạch dưới động phủ tạm thời chậm lại.',{qiLoss:.02,log:'Nguồn linh khí yếu đi, tu vi hao một ít.',logColor:'b'}],
    ['backlash','Công pháp phản phệ','Một đoạn khẩu quyết sai nhịp gây phản phệ.',{qiLoss:.04,hurt:1,log:'Ngươi gắng chịu công pháp phản phệ, hao hụt tu vi và chịu thương.',logColor:'b'}],
    ['vitality','Sinh cơ suy kiệt','Nhiều ngày khép kín khiến khí huyết khô cạn.',{vitalityDamage:6,seclusionInstability:10,log:'Sinh cơ suy yếu; nên cân nhắc xuất quan.',logColor:'b'},'death']
  ];
  for(const [slug,title,description,effects,mode] of positive){
    const id='ee_seclusion_v27_'+slug;
    EE.register({id,category:'quan',activity:'quan',group:'seclusion_boon',title,description,
      conditions:seclusionEligible(id,mode),weight:.65,cooldown:{turns:5,months:24},maxPerLife:3,
      choices:[{id:'receive',label:'Tĩnh tâm đón nhận',effects},
        {id:'ignore',label:'Giữ nhịp tu luyện hiện tại',effects:{log:'Ngươi giữ nguyên nhịp vận khí.'}}]});
  }
  for(const [slug,title,description,effects,mode] of negative){
    const id='ee_seclusion_v27_'+slug;
    EE.register({id,category:'quan',activity:'quan',group:'seclusion_adversity',title,description,
      conditions:(s,ee)=>seclusionEligible(id,mode)(s,ee)&&
        (slug!=='poison'||DanDao.read(s).toxicity>=20),
      weight:.45,cooldown:{turns:6,months:30},maxPerLife:2,
      choices:[{id:'steady',label:'Điều tức hóa giải (mất 1 tháng)',
        effects:{months:1,seclusionInstability:-5,log:'Ngươi chậm rãi điều tức, giảm bớt hiểm họa.',logColor:'g'}},
        {id:'endure',label:'Cắn răng chịu đựng',effects}]});
  }
  const dilemmas=[
    ['vein_shift','Linh mạch dị động','Linh mạch trong động phủ chấn động, linh khí dâng lên rồi rút xuống.'],
    ['demon_question','Tâm ma vấn đạo','Một tiếng hỏi từ nội tâm buộc ngươi đối diện với đạo tâm.'],
    ['unexpected','Cơ duyên bất ngờ','Một luồng đạo vận lạ thoáng hiện trên vách đá.'],
    ['bottleneck','Bình cảnh dị biến','Khí tức trước bình cảnh bỗng trở nên bất ổn.'],
    ['wild_power','Linh lực mất kiểm soát','Linh lực trong kinh mạch bắt đầu xoáy cuộn.'],
    ['toxic_burst','Đan độc bộc phát','Đan độc dồn lên khiến hơi thở nặng nề.'],
    ['life_warning','Thọ nguyên nguy cấp','Sinh cơ hao hụt báo hiệu thời gian tu luyện không còn nhiều.'],
    ['celestial','Thiên địa dị tượng','Ánh sáng kỳ lạ hắt vào cửa động, mang theo một luồng linh lực khó đoán.']
  ];
  for(const [slug,title,description] of dilemmas){
    const id='ee_seclusion_v27_'+slug;
    EE.register({id,category:'quan',activity:'quan',group:'seclusion_choice',title,description,
      conditions:(s,ee)=>seclusionEligible(id)(s,ee)&&
        (slug!=='toxic_burst'||DanDao.read(s).toxicity>=30)&&
        (slug!=='life_warning'||Seclusion.remainingLifeMonths(s)<=s.life*3)&&
        (slug!=='bottleneck'||s.qi>=ProgressiveCultivation.target(s)*.75),
      weight:.55,cooldown:{turns:8,months:36},maxPerLife:2,
      choices:[
        {id:'absorb',label:'Hấp thu linh khí, chấp nhận rủi ro',chance:.65,
          success:{effects:{qiScale:6,seclusionInstability:-3,log:'Ngươi vận khí thành công, tu vi tăng.',logColor:'g'}},
          failure:{effects:{qiLoss:.05,seclusionInstability:10,log:'Linh khí rối loạn, tu vi hao hụt.',logColor:'b'}}},
        {id:'stabilize',label:'Ổn định tâm thần, ưu tiên an toàn',
          effects:{months:1,seclusionInstability:-10,log:'Ngươi giữ vững đạo tâm trước dị tượng.',logColor:'g'}},
        {id:'pass',label:'Bỏ qua dị tượng',effects:{log:'Ngươi không can thiệp và tiếp tục tu luyện.'}}
      ]});
  }
})(typeof window!=='undefined'?window:globalThis);
