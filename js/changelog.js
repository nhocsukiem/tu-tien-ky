// Update content lives here; APP_VERSION in game.js is the release identity.
// Bumping APP_VERSION opens a notice automatically, even before its detailed entry is added.
const CHANGELOG_RELEASES=[
  {
    version:'v2.8.0',title:'Thiên Địa Đổi Mới',subtitle:'Phiên bản V2.8.0 · Đạo Nghiệp',
    intro:'Đạo hữu, con đường tu tiên đã mở ra một chương mới. Hãy khám phá những thay đổi trong phiên bản này.',
    groups:[
      {kind:'new',label:'Nội dung mới',items:[
        ['Hệ thống Đạo Nghiệp','Bốn Đạo Đồ, công pháp tương hợp và hướng phát triển nhân vật mới.'],
        ['Pháp bảo bản mệnh','Luyện khí, ràng buộc, ôn dưỡng, tiến hóa và tu phục pháp bảo trong từng kiếp. Lịch sử pháp bảo được ghi lại khi chuyển sinh.'],
        ['Đan Kiếp nhiều lựa chọn','Ba pha Ngưng tụ Kim Đan, Tâm ma và Lôi kiếp với phẩm Kim Đan được lưu vào hành trình.']
      ]},
      {kind:'improvements',label:'Cải tiến',items:[
        ['Giao diện tu hành','Đạo Nghiệp rõ ràng hơn trên màn hình nhỏ, với tab và vùng chạm dễ sử dụng.'],
        ['Dẫn đường theo cảnh giới','Điều kiện tu luyện và mục tiêu Bế Quan phản ánh đúng nhân vật và bản lưu đã nhập.'],
        ['Phản hồi thao tác','Luyện khí, đổi Đạo Đồ và tổng kết Xuất quan hiển thị kết quả dễ đọc hơn.']
      ]},
      {kind:'balance',label:'Cân bằng gameplay',items:[
        ['Pháp bảo và công pháp','Tương hợp, phẩm chất, độ bền và ôn dưỡng ảnh hưởng hiệu lực thực tế.'],
        ['Lựa chọn Đan Kiếp','Tài nguyên, điều kiện và kết quả được tính theo lựa chọn hợp lệ của từng pha.']
      ]},
      {kind:'fixes',label:'Sửa lỗi',items:[
        ['Mở lại hành trình','Bản lưu hiện trên màn hình đầu sau khi xử lý lựa chọn thống kê và thông báo cập nhật; chỉ vào game khi chọn Tiếp tục tu hành.'],
        ['Cửa sổ tử vong','Màn kết thúc hành trình không còn bị các cửa sổ phụ che khuất; chuyển sinh dọn trạng thái cũ.'],
        ['Đạo Nghiệp sáng và tối','Sửa tương phản, bố cục, ảnh Thể Tu và xử lý ảnh thiếu dưới CSP.'],
        ['Bản lưu và phản hồi','Chặn ID Đạo Nghiệp không hợp lệ; dọn kết quả thu hái cũ sau khi nhập bản lưu khác.']
      ]}
    ]
  },
  {version:'v2.7.2',title:'Bản vá chất lượng',subtitle:'Phiên bản V2.7.2 · Tu hành',
   intro:'Các bản vá cho luồng tu hành, bản lưu và giao diện.',groups:[
     {kind:'improvements',label:'Cải tiến',items:[['Đồng ý thống kê','Lựa chọn quyền riêng tư rõ ràng hơn và có thể đổi trong Cài đặt.'],['Giao diện','Điều chỉnh trạng thái, Bế Quan và bố cục mobile.']]},
     {kind:'fixes',label:'Sửa lỗi',items:[['Bản lưu','Kiểm tra phiên bản và dữ liệu nhập, giữ bản sao lưu có xác thực.'],['Tu luyện','Khôi phục thu hái và chặn đột phá khi thiếu đan.']]}
   ]},
  {version:'v2.7.1',title:'Khắc phục QA độc lập',subtitle:'Phiên bản V2.7.1 · Tu hành',
   intro:'Làm rõ tiến trình đột phá và bảo vệ bản lưu.',groups:[
     {kind:'improvements',label:'Cải tiến',items:[['Đột phá','Hiển thị điều kiện, phẩm đan, xác suất và hậu quả thất bại.'],['Nhật ký và Bế Quan','Giải thích trạng thái, tốc độ và kết quả cơ duyên.']]},
     {kind:'fixes',label:'Sửa lỗi',items:[['Tạm dừng','Giữ lựa chọn tạm dừng qua tải lại và các cửa sổ phụ.'],['Bản lưu','Thêm sao lưu trước khi thay thế và khôi phục quyền tab.']]}
   ]},
  {version:'v2.7.0',title:'Mở rộng Bế Quan',subtitle:'Phiên bản V2.7.0 · Bế Quan',
   intro:'Các phương thức Bế Quan và tiến trình dài hạn.',groups:[
     {kind:'new',label:'Nội dung mới',items:[['Bốn phương thức','Thường, Phục đan, Luyện hóa và Bế tử quan cùng thời hạn và điều kiện dừng.'],['Kết quả Xuất quan','Tổng kết tu vi, thời gian và biến cố trong kỳ Bế Quan.']]},
     {kind:'fixes',label:'Sửa lỗi',items:[['Khôi phục','Bế Quan và quyền ghi bản lưu tiếp tục ổn định sau tải lại.']]}
   ]}
];

const Changelog=(()=>{
  const dialog=document.getElementById('changelogDialog');
  const body=document.getElementById('changelogBody');
  const title=document.getElementById('changelogTitle');
  const subtitle=document.getElementById('changelogSubtitle');
  const historyButton=document.getElementById('changelogHistory');
  const ackKey='tutien_changelog_ack_v1';
  const version=typeof APP_VERSION==='string'?APP_VERSION:'v0.0.0';
  let sessionAck=false,retryQueued=false,loaded=false,opener=null;
  const current=()=>CHANGELOG_RELEASES.find(entry=>entry.version===version)||{
    version,title:'Thiên Địa Đổi Mới',subtitle:'Phiên bản '+version.replace(/^v/,'V'),
    intro:'Đạo hữu, một phiên bản mới đã đến. Hãy xem lịch sử cập nhật để theo dõi hành trình phát triển.',groups:[]
  };
  const element=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node};
  function acknowledged(){
    if(sessionAck)return true;
    try{return localStorage.getItem(ackKey)===version}catch(e){return false}
  }
  function acknowledge(){
    sessionAck=true;
    try{localStorage.setItem(ackKey,version)}catch(e){}
  }
  function renderEntry(entry){
    title.textContent=entry.title;subtitle.textContent=entry.subtitle;
    body.replaceChildren();body.scrollTop=0;
    body.append(element('p','changelog-intro',entry.intro));
    for(const group of entry.groups){
      const section=element('section','changelog-group');section.dataset.kind=group.kind;
      section.append(element('h3','',group.label));
      for(const [heading,description] of group.items){
        const card=element('article','changelog-card');card.append(element('h4','',heading),element('p','',description));section.append(card);
      }
      body.append(section);
    }
    historyButton.textContent='Xem lịch sử cập nhật';historyButton.dataset.view='history';
  }
  function renderHistory(){
    title.textContent='Lịch sử cập nhật';subtitle.textContent='Các phiên bản Thâm Uyên';
    body.replaceChildren();body.scrollTop=0;
    body.append(element('p','changelog-intro','Chọn một phiên bản để xem những thay đổi đã ghi nhận.'));
    const list=element('nav','changelog-history-list');list.setAttribute('aria-label','Lịch sử cập nhật');
    for(const entry of CHANGELOG_RELEASES){
      const button=element('button');button.type='button';button.dataset.version=entry.version;
      button.append(element('strong','',entry.subtitle),element('span','',entry.title));list.append(button);
    }
    if(!CHANGELOG_RELEASES.some(entry=>entry.version===version)){
      const button=element('button');button.type='button';button.dataset.version=version;
      button.append(element('strong','',current().subtitle),element('span','',current().title));list.prepend(button);
    }
    body.append(list);historyButton.textContent='Về phiên bản hiện tại';historyButton.dataset.view='current';
  }
  function blockers(){
    if(!document.getElementById('analyticsConsent').hidden||!document.getElementById('saveConflict').hidden)return true;
    return overlays.some(panel=>panel!==dialog&&panel.id!=='roll'&&!panel.hidden);
  }
  function open(trigger){
    if(blockers())return false;
    opener=trigger||document.activeElement;
    renderEntry(current());dialog.hidden=false;
    return true;
  }
  function close(){if(dialog.hidden)return;acknowledge();dialog.hidden=true;
    const target=opener;opener=null;
    setTimeout(()=>{if(target?.isConnected&&!target.closest('[hidden]'))target.focus({preventScroll:true})},0);
  }
  function maybeShow(){
    if(!loaded||acknowledged()||!dialog.hidden||blockers())return;
    if(typeof SaveManager!=='undefined'&&SaveManager.supportsWriterLock()&&!SaveManager.isCurrent()){
      if(!retryQueued){retryQueued=true;setTimeout(()=>{retryQueued=false;maybeShow()},300)}
      return;
    }
    open();
  }
  document.getElementById('closeChangelog').onclick=close;
  document.getElementById('continueFromChangelog').onclick=close;
  document.getElementById('openChangelogMenu').onclick=event=>open(event.currentTarget);
  document.getElementById('openChangelogSettings').onclick=()=>{document.getElementById('settingsDialog').hidden=true;const trigger=document.getElementById('openSettings');trigger.focus();open(trigger)};
  historyButton.onclick=()=>historyButton.dataset.view==='history'?renderHistory():renderEntry(current());
  body.addEventListener('click',event=>{const button=event.target.closest('[data-version]');if(!button)return;const entry=CHANGELOG_RELEASES.find(item=>item.version===button.dataset.version)||current();renderEntry(entry)});
  const observer=new MutationObserver(maybeShow);
  for(const panel of overlays)if(panel!==dialog)observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
  addEventListener('storage',event=>{if(event.key===ackKey&&event.newValue===version)sessionAck=true});
  addEventListener('load',()=>{loaded=true;maybeShow()},{once:true});
  return {open,close,maybeShow,currentVersion:version};
})();
