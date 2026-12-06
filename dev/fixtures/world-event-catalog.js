// Test-only catalogue, loaded before game.js so pending restore sees the ID.
EventEngine.register({
  id:'qa_world_location',title:'Dấu vết trong cốc',activity:'explore',
  world:{locationId:'location:coctu'},priority:999,
  choices:[{id:'take',label:'Nhặt dấu vết',effects:{stone:2}}]
});
