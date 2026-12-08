// Controlled Event Engine fixture. Its reward makes once-only resolution observable.
EventEngine.register({
  id:'qa_v251_golden',title:'Kiểm thử lịch sử',activity:'explore',priority:999,
  cooldown:{turns:2,months:3},
  choices:[{id:'take',label:'Nhận',effects:{stone:2}}]
});
