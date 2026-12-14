// Static content definitions. Save files store IDs and progress, never these objects.
(function(global){
  const types=new Map();
  const entries=new Map();
  const idPattern=/^[a-z][a-z0-9-]*:[a-z0-9][a-z0-9-]*$/;
  const copy=value=>JSON.parse(JSON.stringify(value));
  function freeze(value){
    if(value&&typeof value==='object'){
      for(const child of Object.values(value))freeze(child);
      Object.freeze(value);
    }
    return value;
  }
  function defineType(type,{parentType=null}={}){
    if(!/^[a-z][a-z0-9-]*$/.test(type)||types.has(type))throw new Error('ContentRegistry: duplicate or invalid type');
    if(parentType!==null&&!types.has(parentType))throw new Error('ContentRegistry: unknown parent type');
    types.set(type,{parentType});
  }
  function register(def){
    if(!def||typeof def!=='object'||Array.isArray(def))throw new Error('ContentRegistry: invalid definition');
    const {id,type,parentId=null,name,contentVersion=1,requirements={},capabilities=[],refs=[]}=def;
    if(!types.has(type)||typeof id!=='string'||!idPattern.test(id)||id.split(':')[0]!==type)
      throw new Error('ContentRegistry: invalid ID or type');
    if(entries.has(id))throw new Error('ContentRegistry: duplicate ID '+id);
    if(typeof name!=='string'||!name.trim()||!Number.isSafeInteger(contentVersion)||contentVersion<1)
      throw new Error('ContentRegistry: invalid name or version');
    const parentType=types.get(type).parentType;
    if(parentType===null?parentId!==null:!entries.has(parentId)||entries.get(parentId).type!==parentType)
      throw new Error('ContentRegistry: invalid parent '+id);
    if(!requirements||typeof requirements!=='object'||Array.isArray(requirements)||
      Object.keys(requirements).some(key=>key!=='realmMin')||
      (requirements.realmMin!==undefined&&(!Number.isInteger(requirements.realmMin)||requirements.realmMin<0||requirements.realmMin>9)))
      throw new Error('ContentRegistry: invalid requirements');
    if(!Array.isArray(capabilities)||capabilities.some(x=>typeof x!=='string'||!x.trim())||
      !Array.isArray(refs)||refs.some(x=>typeof x!=='string'||!idPattern.test(x)))
      throw new Error('ContentRegistry: invalid capabilities or refs');
    const stored=freeze({...copy(def),id,type,parentId,name:name.trim(),contentVersion,
      requirements:copy(requirements),capabilities:[...capabilities],refs:[...refs]});
    entries.set(id,stored);
    return stored;
  }
  function validateRefs(){
    for(const entry of entries.values())for(const id of entry.refs){
      if(!entries.has(id))throw new Error('ContentRegistry: missing reference '+id+' from '+entry.id);
    }
    return true;
  }
  function get(id){return entries.get(id)||null}
  function has(id){return entries.has(id)}
  function list(type){return [...entries.values()].filter(entry=>type===undefined||entry.type===type)}
  function children(parentId){return [...entries.values()].filter(entry=>entry.parentId===parentId)}
  function typeOf(type){return types.get(type)||null}
  global.ContentRegistry={defineType,register,validateRefs,get,has,list,children,typeOf};
})(typeof window!=='undefined'?window:globalThis);
